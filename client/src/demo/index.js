import { AxiosError } from 'axios';
import { api, publicApi } from '../lib/apiClient';
import { demoCollections, demoProducts, demoSettings } from './products';

// A pretend server for previews. It answers the same requests as the real
// one, from sample data kept in this browser, so the real store's database is
// never touched.
const KEY = 'webfarmswear_demo';
const day = 86400000;
const ago = (days) => new Date(Date.now() - days * day).toISOString();
const uid = () => crypto.randomUUID();

const sampleAddress = { id: 'a1', label: 'Home', firstName: 'Asha', lastName: 'Kumar', phone: '98765 43210', street: '12, Beach Road', city: 'Chennai', state: 'Tamil Nadu', zipcode: '600041', country: 'India', isDefault: true };

function sampleOrder(id, status, days, picks, extra = {}) {
    const items = picks.map(([productId, size, quantity]) => {
        const p = demoProducts.find((x) => x.id === productId);
        return { id: uid(), productId, name: p.name, price: p.price, size, quantity };
    });
    return makeOrder({ id, items, status, createdAt: ago(days), updatedAt: ago(Math.max(0, days - 4)), ...extra });
}

function makeOrder({ items, deliveryMethod = 'STANDARD', discountAmount = 0, pointsOff = 0, ...rest }) {
    const subtotal = items.reduce((n, i) => n + i.price * i.quantity, 0);
    const net = subtotal - discountAmount;
    const shippingFee = deliveryMethod === 'EXPRESS' ? 149 : net >= 999 ? 0 : 49;
    const taxAmount = Math.round(net * 5) / 100;
    return {
        id: uid(), subtotal, discountAmount, shippingFee, taxAmount, amount: Math.max(0, Math.round((net + taxAmount + shippingFee - pointsOff) * 100) / 100), deliveryMethod, items,
        address: sampleAddress, paymentMethod: 'COD', payment: rest.status === 'DELIVERED', status: 'ORDER_PLACED', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), ...rest,
    };
}

const fresh = () => ({
    user: null, cart: [], wishlist: [], addresses: [sampleAddress], returns: [], reviews: {}, stock: {},
    orders: [
        sampleOrder('7c41f0d2-demo', 'OUT_FOR_DELIVERY', 4, [['demo-14', 'L', 1], ['demo-12', 'L', 2]], { carrier: 'Delhivery', trackingNumber: '1490 2231 8876' }),
        sampleOrder('b82e6a19-demo', 'DELIVERED', 7, [['demo-1', 'M', 1]], { deliveredAt: ago(2) }),
    ],
    ledger: [{ id: 'l1', points: 125, reason: 'order_earned', createdAt: ago(2) }, { id: 'l2', points: 100, reason: 'referral_signup_bonus', createdAt: ago(30) }],
});

let db;
try { db = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { db = fresh(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* lasts until reload */ } };

const product = (id) => { const p = demoProducts.find((x) => x.id === id); return p && { ...p, stock: db.stock[id] ?? p.stock }; };
const products = () => demoProducts.map((p) => product(p.id));
const withProduct = (row) => ({ ...row, product: product(row.productId) });
const withImages = (order) => ({ ...order, items: order.items.map((i) => ({ ...i, product: { images: product(i.productId)?.images } })) });
const balance = () => db.ledger.reduce((n, l) => n + l.points, 0);

class Refuse extends Error { constructor(status, message) { super(message); this.status = status; } }
const must = (ok, status, message) => { if (!ok) throw new Refuse(status, message); };

const COUPONS = { WELCOME10: { type: 'PERCENT', value: 10, min: 0 }, FLAT200: { type: 'FLAT', value: 200, min: 1500 } };
function coupon(code, subtotal) {
    const c = COUPONS[code?.toUpperCase()];
    must(c, 400, 'This coupon code is not valid');
    must(subtotal >= c.min, 400, `Spend ₹${c.min} or more to use this code`);
    return { code: code.toUpperCase(), type: c.type, value: c.value, discountAmount: c.type === 'FLAT' ? c.value : Math.round(subtotal * c.value) / 100 };
}

const routes = [
    ['get', '/api/storefront', () => ({ products: products(), banners: [], collections: demoCollections, settings: demoSettings })],
    ['get', '/api/products/:id/frequently-bought-together', ([id]) => ({ products: products().filter((p) => p.id !== id && p.category === product(id)?.category && p.stock).slice(2, 6) })],
    ['get', '/api/products/:id', ([id]) => { const p = product(id); must(p, 404, 'Product not found'); return { product: p }; }],
    ['post', '/api/auth/refresh', () => ({ accessToken: db.user ? 'demo' : null })],
    ['get', '/api/auth/me', () => { must(db.user, 401, 'Please sign in'); return { user: db.user }; }],
    ['patch', '/api/auth/me', (_, b) => { db.user = { ...db.user, name: b.name }; return { user: db.user }; }],
    ['post', '/api/auth/logout', () => { db.user = null; return null; }],
    ['post', '/api/auth/(?:login|register)', (_, b) => {
        const name = b.name || b.email.split('@')[0].replace(/[._\d]+/g, ' ').trim() || 'Guest';
        db.user = { id: 'demo-user', name: name.replace(/\b\w/g, (c) => c.toUpperCase()), email: b.email, role: 'CUSTOMER', referralCode: 'DEMO2027', createdAt: ago(200) };
        return { accessToken: 'demo', user: db.user };
    }],
    ['post', '/api/auth/:x', () => null],
    ['get', '/api/cart', () => ({ items: db.cart.map(withProduct) })],
    ['post', '/api/cart/items', (_, b) => {
        const p = product(b.productId);
        const same = db.cart.find((i) => i.productId === b.productId && i.size === b.size);
        must(p.stock >= (same?.quantity || 0) + b.quantity, 409, `Only ${p.stock} left in stock`);
        if (same) same.quantity += b.quantity; else db.cart.push({ id: uid(), ...b });
        return { item: withProduct(same || db.cart.at(-1)) };
    }],
    ['patch', '/api/cart/items/:id', ([id], b) => { const i = db.cart.find((x) => x.id === id); must(i, 404, 'Not in your bag'); i.quantity = b.quantity; return { item: withProduct(i) }; }],
    ['delete', '/api/cart/items/:id', ([id]) => { db.cart = db.cart.filter((x) => x.id !== id); return null; }],
    ['get', '/api/wishlist', () => ({ items: db.wishlist.map(withProduct) })],
    ['post', '/api/wishlist', (_, b) => { db.wishlist.unshift({ id: uid(), productId: b.productId }); return null; }],
    ['delete', '/api/wishlist/:id', ([id]) => { db.wishlist = db.wishlist.filter((w) => w.productId !== id); return null; }],
    ['post', '/api/coupons/validate', (_, b) => coupon(b.code, b.subtotal)],
    ['get', '/api/addresses', () => ({ addresses: db.addresses })],
    ['post', '/api/addresses', (_, b) => {
        const address = { id: uid(), ...b, isDefault: b.isDefault || !db.addresses.length };
        if (address.isDefault) db.addresses.forEach((a) => { a.isDefault = false; });
        db.addresses.push(address);
        return { address };
    }],
    ['patch', '/api/addresses/:id', ([id], b) => {
        if (b.isDefault) db.addresses.forEach((a) => { a.isDefault = false; });
        const a = db.addresses.find((x) => x.id === id);
        Object.assign(a, b);
        return { address: a };
    }],
    ['delete', '/api/addresses/:id', ([id]) => { db.addresses = db.addresses.filter((a) => a.id !== id); return null; }],
    ['get', '/api/loyalty/me', () => ({ balance: balance(), ledger: db.ledger, pointValueInCurrency: 0.25, pointsPerCurrencyUnit: 0.1 })],
    ['get', '/api/orders/mine', () => ({ orders: db.orders.map(withImages) })],
    ['get', '/api/orders/mine/:id', ([id]) => { const o = db.orders.find((x) => x.id === id); must(o, 404, 'Order not found'); return { order: withImages(o) }; }],
    ['post', '/api/orders/place/cod', (_, b) => {
        must(db.cart.length, 400, 'Your bag is empty');
        const items = db.cart.map((i) => { const p = product(i.productId); must(p.stock >= i.quantity, 409, `Only ${p.stock} of ${p.name} left in stock`); return { id: uid(), productId: p.id, name: p.name, price: p.price, size: i.size, quantity: i.quantity }; });
        const subtotal = items.reduce((n, i) => n + i.price * i.quantity, 0);
        const order = makeOrder({ items, address: b.address, deliveryMethod: b.deliveryMethod, couponCode: b.couponCode, discountAmount: b.couponCode ? coupon(b.couponCode, subtotal).discountAmount : 0, pointsOff: (b.redeemPoints || 0) * 0.25 });
        items.forEach((i) => { db.stock[i.productId] = product(i.productId).stock - i.quantity; });
        if (b.redeemPoints) db.ledger.unshift({ id: uid(), points: -b.redeemPoints, reason: 'order_redeemed', createdAt: new Date().toISOString() });
        db.orders.unshift(order);
        db.cart = [];
        return { order: withImages(order) };
    }],
    ['post', '/api/orders/mine/:id/cancel', ([id], b) => { const o = db.orders.find((x) => x.id === id); o.status = 'CANCELLED'; o.cancelReason = b.reason; o.items.forEach((i) => { db.stock[i.productId] = product(i.productId).stock + i.quantity; }); return { order: withImages(o) }; }],
    ['get', '/api/returns/mine', () => ({ returnRequests: db.returns })],
    ['post', '/api/returns', (_, b) => { db.returns.unshift({ id: uid(), status: 'REQUESTED', createdAt: new Date().toISOString(), ...b }); return { returnRequest: db.returns[0] }; }],
    ['get', '/api/reviews/:id', ([id]) => {
        const p = product(id);
        const mine = db.reviews[id] ? [db.reviews[id]] : [];
        const sample = p?.reviewCount ? [{ id: 'r1', rating: 5, comment: 'Soft cloth and true to size. Washed it four times and the colour is the same.', authorName: 'Priya', createdAt: ago(12) }, { id: 'r2', rating: 4, comment: 'Nice fit. Delivery took five days.', authorName: 'Imran', createdAt: ago(26) }] : [];
        return { reviews: [...mine, ...sample], averageRating: p?.averageRating || mine[0]?.rating || 0, reviewCount: (p?.reviewCount || 0) + mine.length };
    }],
    ['post', '/api/reviews/:id', ([id], b) => { db.reviews[id] = { id: uid(), ...b, authorName: db.user.name, createdAt: new Date().toISOString() }; return { review: db.reviews[id] }; }],
    ['get', '/api/questions/product/:id', () => ({ questions: [{ id: 'q1', question: 'Does the colour run in the first wash?', answer: 'No, but wash it on its own the first time to be safe.' }] })],
    ['post', '/api/questions', () => ({ question: {} })],
    ['post', '/api/newsletter', () => null, 'You are on the list. Look out for our next email.'],
    ['post', '/api/contact', () => null, 'Message sent'],
].map(([method, path, run, message]) => ({ method, run, message, match: new RegExp(`^${path.replace(/\/:\w+/g, '/([^/]+)')}$`) }));

async function adapter(config) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    const path = (config.url || '').split('?')[0];
    const body = typeof config.data === 'string' && config.data ? JSON.parse(config.data) : config.data || {};
    const reply = (status, data) => ({ data, status, statusText: '', headers: {}, config });
    const route = routes.find((r) => r.method === config.method && r.match.test(path));
    try {
        must(route, 404, 'This is not part of the sample store');
        const data = route.run(path.match(route.match).slice(1), body);
        save();
        return reply(200, { success: true, data, message: route.message || '' });
    } catch (error) {
        if (!(error instanceof Refuse)) console.error('Sample store:', error);
        const response = reply(error.status || 500, { success: false, message: error.message });
        throw new AxiosError(error.message, 'ERR', config, null, response);
    }
}

export function installDemo() {
    api.defaults.adapter = adapter;
    publicApi.defaults.adapter = adapter;
}

// Opening a preview with ?phones=/shop,/cart shows those pages side by side
// at the size of a phone, for checking the design.
export function showPhones() {
    const params = new URLSearchParams(window.location.search);
    const pages = params.get('phones');
    if (!pages) return false;
    if (params.has('shopper')) {
        db = { ...fresh(), user: { id: 'demo-user', name: 'Asha Kumar', email: 'asha@example.com', referralCode: 'DEMO2027', createdAt: ago(200) }, cart: [{ id: 'c1', productId: 'demo-14', size: 'L', quantity: 2 }, { id: 'c2', productId: 'demo-47', size: '4-5Y', quantity: 1 }], wishlist: [{ id: 'w1', productId: 'demo-28' }, { id: 'w2', productId: 'demo-51' }] };
        save();
    }
    document.body.style.cssText = 'display:flex;gap:16px;padding:16px;background:#C9CDE0';
    const wide = Number(params.get('wide')) || 390;
    const title = document.createElement('p');
    title.textContent = 'Opening the pages';
    document.body.append(title);
    setTimeout(() => {
        title.remove();
        for (const src of pages.split(',')) {
            const frame = document.createElement('iframe');
            frame.src = src;
            frame.title = src;
            frame.style.cssText = `width:${wide}px;height:${Number(params.get('tall')) || 844}px;border:0;background:#fff;flex:none`;
            // ?scroll=600 looks further down the page.
            if (params.get('scroll')) frame.addEventListener('load', () => setTimeout(() => frame.contentWindow.scrollTo(0, Number(params.get('scroll'))), 2500));
            document.body.append(frame);
        }
    }, 3000);
    return true;
}
