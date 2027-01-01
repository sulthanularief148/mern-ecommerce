import { settingsRepository } from './settings.repository.js';
import { cached, invalidateByPrefix } from '../../utils/cache.js';
import { env } from '../../config/env.js';
import { RETURN_WINDOW_DAYS } from '../../constants/index.js';

const CACHE_KEY = 'cache:settings:store';
const CACHE_PREFIX = 'cache:settings:';

const DEFAULTS = {
    storeName: "Webfarm's Wear",
    supportEmail: 'support@webfarmswear.com',
    supportPhone: '+91 8248566678',
    address: '3/12, Royal Street, Chennai',
    currencySymbol: '₹',
    taxRatePercent: 5,
    standardShippingFee: 49,
    expressShippingFee: 149,
    freeShippingThreshold: 999,
    socialInstagram: '',
    socialFacebook: '',
    announcement: '', // one line shown at the top of the store; empty hides it
    codEnabled: true,
    // Loyalty & referrals
    pointsPerCurrencyUnit: 0.1, // 1 point per ₹10 spent
    pointValueInCurrency: 0.1, // 1 point = ₹0.1 when redeemed (100 points = ₹10)
    referralSignupBonusPoints: 50, // credited to a new signup that used a referral code
    referralBonusPoints: 100, // credited to the referrer once the referred user's first order is paid/delivered
};

export const settingsService = {
    // Read on essentially every order-placement and now every storefront
    // page load (via /public) — worth caching like the product catalog is.
    async get() {
        return cached(CACHE_KEY, async () => {
            const row = await settingsRepository.find();
            return { ...DEFAULTS, ...(row?.value || {}) };
        });
    },

    // Only what a shopper's screen needs, never the full settings object.
    // Payment methods are listed only when they can really be used, so the
    // checkout never offers a button that fails. Razorpay's key id is public
    // by design (it is part of every Razorpay checkout page); the secret isn't here.
    async getPublic() {
        const s = await this.get();
        const razorpay = Boolean(env.razorpay.keyId && env.razorpay.keySecret);
        return {
            storeName: s.storeName,
            supportEmail: s.supportEmail,
            supportPhone: s.supportPhone,
            address: s.address,
            currencySymbol: s.currencySymbol,
            taxRatePercent: s.taxRatePercent,
            standardShippingFee: s.standardShippingFee,
            expressShippingFee: s.expressShippingFee,
            freeShippingThreshold: s.freeShippingThreshold,
            socialInstagram: s.socialInstagram,
            socialFacebook: s.socialFacebook,
            announcement: s.announcement,
            returnWindowDays: RETURN_WINDOW_DAYS,
            pointsPerCurrencyUnit: s.pointsPerCurrencyUnit,
            pointValueInCurrency: s.pointValueInCurrency,
            paymentMethods: {
                cod: s.codEnabled !== false,
                stripe: Boolean(env.stripe.apiKey),
                razorpay,
            },
            razorpayKeyId: razorpay ? env.razorpay.keyId : null,
        };
    },

    async update(patch) {
        const current = await this.get();
        const merged = { ...current, ...patch };
        await settingsRepository.upsert(merged);
        await invalidateByPrefix(CACHE_PREFIX);
        return merged;
    },
};
