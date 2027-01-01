export const STATUSES = [
    { value: 'ORDER_PLACED', label: 'New' },
    { value: 'PACKING', label: 'Packing' },
    { value: 'SHIPPED', label: 'Shipped' },
    { value: 'OUT_FOR_DELIVERY', label: 'Out for delivery' },
    { value: 'DELIVERED', label: 'Delivered' },
    { value: 'CANCELLED', label: 'Cancelled' },
];

export const statusLabel = (value) => STATUSES.find((s) => s.value === value)?.label || value;

export const PAID_BY = { COD: 'Cash on delivery', STRIPE: 'Card (Stripe)', RAZORPAY: 'Razorpay' };

// The button that moves an order one step on.
export const NEXT_STEP = {
    ORDER_PLACED: { to: 'PACKING', label: 'Start packing' },
    PACKING: { to: 'SHIPPED', label: 'Mark as shipped' },
    SHIPPED: { to: 'OUT_FOR_DELIVERY', label: 'Out for delivery' },
    OUT_FOR_DELIVERY: { to: 'DELIVERED', label: 'Mark as delivered' },
};
