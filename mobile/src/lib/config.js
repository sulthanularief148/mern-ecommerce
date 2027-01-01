// Where the app finds your store.
// These are read at build time. To point the app at another server, set
// EXPO_PUBLIC_API_URL (and the others) before building, for example as
// GitHub Actions variables. The defaults are your live Vercel deployments.
export const API_URL =
    process.env.EXPO_PUBLIC_API_URL || 'https://mern-ecommerce-backend-mocha.vercel.app';

// The web storefront. Stripe sends the customer back to this site's
// /verify page after paying, and the app watches for that page.
export const WEB_STORE_URL =
    process.env.EXPO_PUBLIC_WEB_STORE_URL || 'https://mern-ecommerce-frontend-blush.vercel.app';

// Razorpay's public key (the same value as VITE_RAZORPAY_API_KEY on the web).
// Leave it empty and the app simply hides the Razorpay option.
export const RAZORPAY_KEY = process.env.EXPO_PUBLIC_RAZORPAY_KEY || '';

export const STORE_NAME = "Webfarm's Wear";
export const CURRENCY = '₹';
