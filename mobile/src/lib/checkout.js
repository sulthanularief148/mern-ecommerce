// Delivery options and the price estimate shown at checkout.
// Copied from client/src/constant/checkout.js. The server always works out
// the real total when the order is placed; this is only the preview.
export const FREE_SHIPPING_THRESHOLD = 999;
export const TAX_RATE = 0.05;

export const DELIVERY_METHODS = {
    STANDARD: { label: 'Standard delivery', fee: 49, etaDays: [4, 6] },
    EXPRESS: { label: 'Express delivery', fee: 149, etaDays: [1, 2] },
};

export function deliveryMethodsFor(settings) {
    if (!settings) return DELIVERY_METHODS;
    return {
        STANDARD: { ...DELIVERY_METHODS.STANDARD, fee: Number(settings.standardShippingFee ?? 49) },
        EXPRESS: { ...DELIVERY_METHODS.EXPRESS, fee: Number(settings.expressShippingFee ?? 149) },
    };
}

export function estimateTotals({ subtotal, discountAmount = 0, pointsDiscount = 0, deliveryMethod = 'STANDARD', settings }) {
    const methods = deliveryMethodsFor(settings);
    const freeShippingThreshold = Number(settings?.freeShippingThreshold ?? FREE_SHIPPING_THRESHOLD);
    const taxRate = settings?.taxRatePercent != null ? Number(settings.taxRatePercent) / 100 : TAX_RATE;

    const discounted = Math.max(subtotal - discountAmount, 0);
    const method = methods[deliveryMethod] ? deliveryMethod : 'STANDARD';
    const shippingFee = method === 'STANDARD' && discounted >= freeShippingThreshold ? 0 : methods[method].fee;
    const taxAmount = Math.round(discounted * taxRate * 100) / 100;
    const beforePoints = Math.round((discounted + taxAmount + shippingFee) * 100) / 100;
    const pointsOff = Math.min(pointsDiscount, beforePoints);
    const total = Math.round((beforePoints - pointsOff) * 100) / 100;
    return { subtotal, discountAmount, pointsDiscount: pointsOff, shippingFee, taxAmount, total, freeShippingThreshold };
}

export function estimatedDeliveryDate(deliveryMethod = 'STANDARD') {
    const method = DELIVERY_METHODS[deliveryMethod] ? deliveryMethod : 'STANDARD';
    const [minDays, maxDays] = DELIVERY_METHODS[method].etaDays;
    const fmt = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    const min = new Date(); min.setDate(min.getDate() + minDays);
    const max = new Date(); max.setDate(max.getDate() + maxDays);
    return `${fmt(min)} to ${fmt(max)}`;
}

export const ORDER_STEPS = [
    { key: 'ORDER_PLACED', label: 'Order placed' },
    { key: 'PACKING', label: 'Packing' },
    { key: 'SHIPPED', label: 'Shipped' },
    { key: 'OUT_FOR_DELIVERY', label: 'Out for delivery' },
    { key: 'DELIVERED', label: 'Delivered' },
];

export function statusLabel(status) {
    if (status === 'CANCELLED') return 'Cancelled';
    return ORDER_STEPS.find((s) => s.key === status)?.label || status;
}

export function money(value) {
    const n = Math.round(Number(value || 0) * 100) / 100;
    return `₹${n.toLocaleString('en-IN', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
}

export function discountPercent(product) {
    const was = Number(product?.compareAtPrice || 0);
    const now = Number(product?.price || 0);
    return was > now ? Math.round(((was - now) / was) * 100) : 0;
}

export const shortDate = (date) => new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const orderNo = (id) => String(id).slice(0, 8).toUpperCase();
