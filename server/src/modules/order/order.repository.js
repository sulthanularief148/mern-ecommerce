import { prisma } from '../../config/database.js';
import { ApiError } from '../../utils/ApiError.js';

export const orderRepository = {
    // Takes the items out of stock and creates the order together, so two
    // customers can't both buy the last piece: the stock row is only changed
    // if enough is left at that moment, and if any item fails nothing is saved.
    createWithItems({
        userId, amount, subtotal, discountAmount, taxAmount, shippingFee,
        couponCode, deliveryMethod, address, paymentMethod, items, pointsRedeemed,
    }) {
        return prisma.$transaction(async (tx) => {
            for (const item of items) {
                const { count } = await tx.product.updateMany({
                    where: { id: item.productId, archived: false, stock: { gte: item.quantity } },
                    data: { stock: { decrement: item.quantity } },
                });
                if (count === 0) {
                    const product = await tx.product.findUnique({ where: { id: item.productId }, select: { stock: true } });
                    const left = product?.stock || 0;
                    throw ApiError.conflict(left > 0
                        ? `Only ${left} of ${item.name} left in stock. Please lower the quantity.`
                        : `${item.name} just sold out. Please remove it from your bag.`);
                }
            }
            return tx.order.create({
                data: {
                    stockHeld: true,
                    userId,
                    amount,
                    subtotal,
                    discountAmount,
                    taxAmount,
                    shippingFee,
                    couponCode,
                    deliveryMethod,
                    address,
                    paymentMethod,
                    pointsRedeemed: pointsRedeemed || 0,
                    items: { create: items },
                },
                include: { items: { include: { product: { select: { images: true } } } } },
            });
        }, { maxWait: 10000, timeout: 20000 });
    },

    // Cancels an order and puts its items back on the shelf. Returns false if
    // it was already cancelled, so stock and points are never given back twice.
    cancel(id, cancelReason) {
        return prisma.$transaction(async (tx) => {
            const order = await tx.order.findUnique({ where: { id }, include: { items: true } });
            if (!order || order.status === 'CANCELLED') return false;
            const { count } = await tx.order.updateMany({
                where: { id, status: order.status },
                data: { status: 'CANCELLED', stockHeld: false, cancelReason: cancelReason || null },
            });
            if (count === 0) return false;
            if (order.stockHeld) {
                for (const item of order.items) {
                    await tx.product.updateMany({
                        where: { id: item.productId },
                        data: { stock: { increment: item.quantity } },
                    });
                }
            }
            return true;
        }, { maxWait: 10000, timeout: 20000 });
    },

    // Online orders whose customer never finished paying.
    findAbandonedUnpaid(before) {
        return prisma.order.findMany({
            where: {
                payment: false, status: 'ORDER_PLACED', stockHeld: true,
                paymentMethod: { in: ['STRIPE', 'RAZORPAY'] }, createdAt: { lt: before },
            },
            take: 20,
        });
    },
    findById(id) {
        return prisma.order.findUnique({
            where: { id },
            include: {
                items: { include: { product: { select: { images: true } } } },
                user: { select: { name: true, email: true } },
            },
        });
    },
    findByStripeSessionId(stripeSessionId) {
        return prisma.order.findFirst({ where: { stripeSessionId } });
    },
    setStripeSessionId(id, stripeSessionId) {
        return prisma.order.update({ where: { id }, data: { stripeSessionId } });
    },
    findByUser(userId) {
        return prisma.order.findMany({
            where: { userId },
            include: { items: { include: { product: { select: { images: true } } } } },
            orderBy: { createdAt: 'desc' },
        });
    },
    findAll() {
        return prisma.order.findMany({
            include: {
                items: { include: { product: { select: { images: true } } } },
                user: { select: { name: true, email: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    },
    markPaid(id, paymentRef) {
        return prisma.order.update({ where: { id }, data: { payment: true, ...(paymentRef ? { paymentRef } : {}) } });
    },
    updateStatus(id, status) {
        return prisma.order.update({
            where: { id },
            data: { status, ...(status === 'DELIVERED' ? { deliveredAt: new Date() } : {}) },
        });
    },
    setTracking(id, { trackingNumber, carrier, trackingUrl }) {
        return prisma.order.update({ where: { id }, data: { trackingNumber, carrier, trackingUrl } });
    },
    deleteById(id) {
        return prisma.order.delete({ where: { id } }).catch((err) => {
            if (err.code === 'P2025') return null;
            throw err;
        });
    },
};
