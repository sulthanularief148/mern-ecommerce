// Every call the app makes to your API, in one place.
// These match client/src/services/*.js in the web store.
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { api, setAccessToken, getAccessToken } from './api';
import { API_URL, WEB_STORE_URL } from './config';

// ---------- Auth ----------
export async function register({ name, email, password, referralCode }) {
    const res = await api.post('/api/auth/register', {
        name, email, password, referralCode: referralCode || undefined,
    });
    setAccessToken(res.data.data.accessToken);
    return res.data.data.user;
}

export async function login({ email, password }) {
    const res = await api.post('/api/auth/login', { email, password });
    setAccessToken(res.data.data.accessToken);
    return res.data.data.user;
}

export async function logout() {
    try {
        await api.post('/api/auth/logout');
    } finally {
        setAccessToken(null);
    }
}

export async function fetchMe() {
    const res = await api.get('/api/auth/me');
    return res.data.data.user;
}

export async function updateProfile({ name }) {
    const res = await api.patch('/api/auth/me', { name });
    return res.data.data.user;
}

export async function changePassword({ currentPassword, newPassword }) {
    const res = await api.post('/api/auth/change-password', { currentPassword, newPassword });
    return res.data.message;
}

export async function forgotPassword(email) {
    const res = await api.post('/api/auth/forgot-password', { email });
    return res.data.message;
}

// ---------- Products ----------
// Products, banners, collections and store settings in one answer. A server
// from before the redesign doesn't have it yet, so then ask one by one.
export async function fetchStorefront() {
    try {
        return (await api.get('/api/storefront')).data.data;
    } catch (error) {
        if (error.response?.status !== 404) throw error;
        const quiet = (request) => request.catch(() => null);
        const [products, settings, hero, promo] = await Promise.all([
            api.get('/api/products/list'),
            quiet(api.get('/api/settings/public')),
            quiet(api.get('/api/banners/slot/HERO')),
            quiet(api.get('/api/banners/slot/PROMO')),
        ]);
        return {
            products: products.data.data.products,
            settings: settings?.data.data.settings || null,
            banners: [hero, promo].flatMap((r) => r?.data.data.banners || []),
            collections: [],
        };
    }
}

export async function fetchProduct(id) {
    const res = await api.get(`/api/products/${id}`);
    return res.data.data.product;
}

export async function fetchFrequentlyBoughtTogether(id) {
    const res = await api.get(`/api/products/${id}/frequently-bought-together`);
    return res.data.data.products;
}

// ---------- Reviews and questions ----------
export async function fetchReviews(productId) {
    const res = await api.get(`/api/reviews/${productId}`);
    return res.data.data; // { reviews, averageRating, reviewCount }
}

export async function submitReview(productId, { rating, comment }) {
    const res = await api.post(`/api/reviews/${productId}`, { rating, comment });
    return res.data.data.review;
}

export async function fetchQuestions(productId) {
    const res = await api.get(`/api/questions/product/${productId}`);
    return res.data.data.questions;
}

export async function askQuestion(productId, question) {
    const res = await api.post('/api/questions', { productId, question });
    return res.data.data.question;
}

// ---------- Cart ----------
export async function fetchCart() {
    const res = await api.get('/api/cart');
    return res.data.data.items;
}

export async function addCartItem({ productId, size, quantity = 1 }) {
    const res = await api.post('/api/cart/items', { productId, size, quantity });
    return res.data.data.item;
}

export async function updateCartItem(itemId, quantity) {
    const res = await api.patch(`/api/cart/items/${itemId}`, { quantity });
    return res.data.data.item;
}

export async function removeCartItem(itemId) {
    await api.delete(`/api/cart/items/${itemId}`);
}

export async function validateCoupon(code, subtotal) {
    const res = await api.post('/api/coupons/validate', { code, subtotal });
    return res.data.data;
}

// ---------- Wishlist ----------
export async function fetchWishlist() {
    const res = await api.get('/api/wishlist');
    return res.data.data.items;
}

export async function addToWishlist(productId) {
    await api.post('/api/wishlist', { productId });
}

export async function removeFromWishlist(productId) {
    await api.delete(`/api/wishlist/${productId}`);
}

// ---------- Loyalty points ----------
export async function fetchLoyaltySummary() {
    const res = await api.get('/api/loyalty/me');
    return res.data.data;
}

// ---------- Addresses ----------
export async function fetchAddresses() {
    const res = await api.get('/api/addresses');
    return res.data.data.addresses;
}

export async function createAddress(address) {
    const res = await api.post('/api/addresses', address);
    return res.data.data.address;
}

export async function updateAddress(id, changes) {
    const res = await api.patch(`/api/addresses/${id}`, changes);
    return res.data.data.address;
}

export async function deleteAddress(id) {
    await api.delete(`/api/addresses/${id}`);
}

// ---------- Orders ----------
export async function placeOrderCOD(address, options) {
    const res = await api.post('/api/orders/place/cod', { address, paymentMethod: 'COD', ...options });
    return res.data.data.order;
}

// The server builds Stripe's "return to" link from the Origin header, which
// a phone app doesn't send by itself. We send the web store's address, so
// Stripe returns to <web store>/verify, and the payment screen watches for it.
export async function placeOrderStripe(address, options) {
    const res = await api.post(
        '/api/orders/place/stripe',
        { address, paymentMethod: 'STRIPE', ...options },
        { headers: { Origin: WEB_STORE_URL } }
    );
    return res.data.data; // { sessionUrl, orderId }
}

export async function placeOrderRazorpay(address, options) {
    const res = await api.post('/api/orders/place/razorpay', { address, paymentMethod: 'RAZORPAY', ...options });
    return res.data.data; // { order, orderId }
}

export async function verifyStripe(orderId) {
    const res = await api.post('/api/orders/verify/stripe', { orderId });
    return res.data.data; // { paid }
}

export async function verifyRazorpay(payload) {
    const res = await api.post('/api/orders/verify/razorpay', payload);
    return res.data.data;
}

export async function fetchMyOrders() {
    const res = await api.get('/api/orders/mine');
    return res.data.data.orders;
}

export async function fetchMyOrder(id) {
    const res = await api.get(`/api/orders/mine/${id}`);
    return res.data.data.order;
}

export async function cancelOrder(id, reason) {
    const res = await api.post(`/api/orders/mine/${id}/cancel`, { reason });
    return res.data.data.order;
}

// type is 'RETURN' or 'EXCHANGE'
export async function createReturn(orderId, { type, reason }) {
    const res = await api.post('/api/returns', { orderId, type, reason });
    return res.data.data.returnRequest;
}

export async function fetchMyReturns() {
    const res = await api.get('/api/returns/mine');
    return res.data.data.returnRequests;
}

// Downloads the PDF invoice to the phone, then opens the share sheet so the
// customer can save it or send it on.
export async function downloadInvoice(orderId) {
    const destination = new File(Paths.cache, `invoice-${orderId.slice(0, 8)}.pdf`);
    if (destination.exists) destination.delete();
    const task = File.createDownloadTask(`${API_URL}/api/orders/mine/${orderId}/invoice`, destination, {
        headers: { Authorization: `Bearer ${getAccessToken()}` },
    });
    const file = await task.downloadAsync();
    if (file && (await Sharing.isAvailableAsync())) {
        await Sharing.shareAsync(file.uri, { mimeType: 'application/pdf', dialogTitle: 'Invoice' });
    }
    return file;
}

// ---------- Contact ----------
export async function submitContactForm({ name, email, message }) {
    const res = await api.post('/api/contact', { name, email, message });
    return res.data.message;
}
