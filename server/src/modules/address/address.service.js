import { prisma } from '../../config/database.js';
import { ApiError } from '../../utils/ApiError.js';

const MAX_ADDRESSES = 10;

const findOwned = async (userId, id) => {
    const address = await prisma.address.findFirst({ where: { id, userId } });
    if (!address) throw ApiError.notFound('Address not found');
    return address;
};

// Only one address per customer can be the default one.
const clearDefault = (tx, userId) => tx.address.updateMany({ where: { userId, isDefault: true }, data: { isDefault: false } });

export const addressService = {
    list(userId) {
        return prisma.address.findMany({ where: { userId }, orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }] });
    },

    async create(userId, data) {
        const count = await prisma.address.count({ where: { userId } });
        if (count >= MAX_ADDRESSES) throw ApiError.badRequest(`You can save up to ${MAX_ADDRESSES} addresses`);
        const isDefault = count === 0 || Boolean(data.isDefault);
        return prisma.$transaction(async (tx) => {
            if (isDefault) await clearDefault(tx, userId);
            return tx.address.create({ data: { ...data, isDefault, userId } });
        });
    },

    async update(userId, id, data) {
        await findOwned(userId, id);
        return prisma.$transaction(async (tx) => {
            if (data.isDefault) await clearDefault(tx, userId);
            return tx.address.update({ where: { id }, data });
        });
    },

    async remove(userId, id) {
        const address = await findOwned(userId, id);
        await prisma.address.delete({ where: { id } });
        if (address.isDefault) {
            const next = await prisma.address.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' } });
            if (next) await prisma.address.update({ where: { id: next.id }, data: { isDefault: true } });
        }
    },
};
