import { PrismaClient } from '@prisma/client';
import { env } from './env.js';
import { logger } from './logger.js';

// A single Prisma instance is reused across the process (and across hot
// reloads in dev) — creating a new PrismaClient per request/import exhausts
// MySQL's connection pool under load.
const globalForPrisma = globalThis;

// On Vercel every function instance opens its own pool, and shared MySQL
// hosts (like Hostinger) allow only a few connections per user. Use one
// connection per instance and wait longer for it, so cold starts don't fail
// with "Timed out fetching a new connection from the connection pool".
function databaseUrl() {
    const raw = env.databaseUrl;
    if (!raw || !env.isVercel) return raw;
    try {
        const url = new URL(raw);
        url.searchParams.set('connection_limit', '1');
        if (!url.searchParams.has('pool_timeout')) url.searchParams.set('pool_timeout', '20');
        if (!url.searchParams.has('connect_timeout')) url.searchParams.set('connect_timeout', '20');
        return url.toString();
    } catch {
        return raw;
    }
}

export const prisma = globalForPrisma.__prisma__ ?? new PrismaClient({
    log: env.isProduction ? ['error', 'warn'] : ['warn', 'error'],
    datasources: { db: { url: databaseUrl() } },
});

if (!env.isProduction) {
    globalForPrisma.__prisma__ = prisma;
}

export async function connectDatabase() {
    await prisma.$queryRaw`SELECT 1`;
    logger.info('Connected to MySQL via Prisma');
}

export async function disconnectDatabase() {
    await prisma.$disconnect();
}
