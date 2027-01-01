import Redis from 'ioredis';
import { env } from './env.js';
import { logger } from './logger.js';
import { prisma } from './database.js';

// True when a real Redis server is configured. Without one, the server still
// works: tokens go to MySQL (below), the cache is skipped and rate limits use
// express-rate-limit's in-memory store.
export const hasRedis = Boolean(env.redisUrl);

// A tiny stand-in for the handful of Redis commands the token code uses
// (get, set with EX, del, sadd, srem, smembers, expire), backed by the
// `kv_entries` table. Sets are stored as a JSON array in `value`.
function createDatabaseStore() {
    const live = (key) => ({
        key,
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
    });
    const expiry = (mode, seconds) => (
        mode && String(mode).toUpperCase() === 'EX' && seconds
            ? new Date(Date.now() + Number(seconds) * 1000)
            : null
    );
    const readSet = async (key) => {
        const row = await prisma.kvEntry.findFirst({ where: live(key) });
        if (!row) return { members: [], expiresAt: null };
        try {
            return { members: JSON.parse(row.value), expiresAt: row.expiresAt };
        } catch {
            return { members: [], expiresAt: row.expiresAt };
        }
    };
    const writeSet = (key, members, expiresAt) => prisma.kvEntry.upsert({
        where: { key },
        create: { key, value: JSON.stringify(members), expiresAt },
        update: { value: JSON.stringify(members), expiresAt },
    });

    return {
        status: 'ready',
        async get(key) {
            const row = await prisma.kvEntry.findFirst({ where: live(key) });
            return row ? row.value : null;
        },
        async set(key, value, mode, seconds) {
            const expiresAt = expiry(mode, seconds);
            await prisma.kvEntry.upsert({
                where: { key },
                create: { key, value: String(value), expiresAt },
                update: { value: String(value), expiresAt },
            });
            // Clear out expired rows now and then so the table stays small.
            if (Math.random() < 0.05) {
                prisma.kvEntry.deleteMany({ where: { expiresAt: { lt: new Date() } } })
                    .catch((err) => logger.warn(`kv cleanup failed: ${err.message}`));
            }
            return 'OK';
        },
        async del(...keys) {
            const { count } = await prisma.kvEntry.deleteMany({ where: { key: { in: keys.flat() } } });
            return count;
        },
        async sadd(key, ...members) {
            const { members: current, expiresAt } = await readSet(key);
            const next = [...new Set([...current, ...members.flat()])];
            await writeSet(key, next, expiresAt);
            return next.length - current.length;
        },
        async srem(key, ...members) {
            const { members: current, expiresAt } = await readSet(key);
            const drop = new Set(members.flat());
            const next = current.filter((m) => !drop.has(m));
            if (next.length === current.length) return 0;
            await writeSet(key, next, expiresAt);
            return current.length - next.length;
        },
        async smembers(key) {
            return (await readSet(key)).members;
        },
        async expire(key, seconds) {
            const { count } = await prisma.kvEntry.updateMany({
                where: live(key),
                data: { expiresAt: new Date(Date.now() + Number(seconds) * 1000) },
            });
            return count;
        },
        disconnect() {},
    };
}

export const redis = hasRedis
    ? new Redis(env.redisUrl, {
        maxRetriesPerRequest: 3,
        retryStrategy: (times) => Math.min(times * 200, 2000),
        lazyConnect: true,
    })
    : createDatabaseStore();

if (hasRedis) {
    redis.on('error', (err) => logger.error(`Redis error: ${err.message}`));
    redis.on('connect', () => logger.info('Connected to Redis'));
}

export async function connectRedis() {
    if (!hasRedis) {
        logger.warn('REDIS_URL not set: using MySQL for tokens, no cache, per-instance rate limits');
        return;
    }
    if (redis.status === 'ready' || redis.status === 'connecting') return;
    await redis.connect();
}
