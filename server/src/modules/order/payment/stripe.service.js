import Stripe from 'stripe';
import { env } from '../../../config/env.js';
import { CURRENCY } from '../../../constants/index.js';
import { ApiError } from '../../../utils/ApiError.js';

// Created on first use, so a store without Stripe keys still starts.
let client;
function getStripe() {
    if (!env.stripe.apiKey) throw ApiError.badRequest('Card payment is not set up for this store yet');
    client ??= new Stripe(env.stripe.apiKey);
    return client;
}

export async function createStripeSession({ order, origin }) {
    const line_items = order.items.map((item) => ({
        price_data: {
            currency: CURRENCY,
            product_data: { name: item.name },
            unit_amount: Math.round(Number(item.price) * 100),
        },
        quantity: item.quantity,
    }));

    if (Number(order.shippingFee) > 0) {
        line_items.push({
            price_data: {
                currency: CURRENCY,
                product_data: { name: 'Delivery Charges' },
                unit_amount: Math.round(Number(order.shippingFee) * 100),
            },
            quantity: 1,
        });
    }

    if (Number(order.taxAmount) > 0) {
        line_items.push({
            price_data: {
                currency: CURRENCY,
                product_data: { name: 'Tax' },
                unit_amount: Math.round(Number(order.taxAmount) * 100),
            },
            quantity: 1,
        });
    }

    // Stripe line items can't carry a negative unit_amount, so everything that
    // lowers the total (a coupon, loyalty points) goes in as one one-time Stripe
    // coupon. Working it out from the order's own total means Stripe always
    // charges exactly what the customer was shown.
    const stripe = getStripe();
    const gross = line_items.reduce((sum, li) => sum + li.price_data.unit_amount * li.quantity, 0);
    const amountOff = gross - Math.round(Number(order.amount) * 100);
    let discounts;
    if (amountOff > 0) {
        const stripeCoupon = await stripe.coupons.create({
            amount_off: amountOff,
            currency: CURRENCY,
            duration: 'once',
            name: order.couponCode ? `Coupon ${order.couponCode}` : 'Discount',
        });
        discounts = [{ coupon: stripeCoupon.id }];
    }

    return stripe.checkout.sessions.create({
        // No ?success=true in these URLs on purpose — the client used to read
        // that flag straight off the query string and pass it back to
        // /verify/stripe, which the server then trusted verbatim, letting
        // anyone mark their own order paid by editing the address bar. The
        // server now looks up payment_status from Stripe itself instead.
        success_url: `${origin}/verify?orderId=${order.id}`,
        cancel_url: `${origin}/verify?orderId=${order.id}`,
        line_items,
        ...(discounts ? { discounts } : {}),
        mode: 'payment',
        metadata: { orderId: order.id },
    });
}

export function retrieveStripeSession(sessionId) {
    return getStripe().checkout.sessions.retrieve(sessionId);
}

export function expireStripeSession(sessionId) {
    return getStripe().checkout.sessions.expire(sessionId);
}

export function constructStripeWebhookEvent(rawBody, signature) {
    return getStripe().webhooks.constructEvent(rawBody, signature, env.stripe.webhookSecret);
}
