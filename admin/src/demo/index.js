import { AxiosError } from 'axios';
import { api } from '../lib/apiClient';
import { demoCollections, demoProducts, demoSettings, photo } from './products';

// A pretend server for previews. It answers the same requests as the real
// one, from sample data kept in this browser, so the real orders, products
// and customers are never touched.
const KEY = 'webfarmswear_admin_demo';
const ago = (days) => new Date(Date.now() - days * 86400000).toISOString();
const uid = () => crypto.randomUUID();
const sum = (rows, pick) => rows.reduce((n, r) => n + pick(r), 0);

const PEOPLE = [
    ['Asha Kumar', 'Chennai', '600041'], ['Imran Khan', 'Cuddalore', '607001'], ['Priya Raman', 'Coimbatore', '641004'], ['Deepa Nair', 'Kochi', '682016'],
    ['Karthik S', 'Madurai', '625001'], ['Fathima Begum', 'Chidambaram', '608001'], ['Ravi Shankar', 'Bengaluru', '560001'], ['Meena Iyer', 'Trichy', '620001'],
].map(([name, city, zipcode], i) => ({ id: `u${i + 1}`, name, city, zipcode, email: `${name.split(' ')[0].toLowerCase()}@example.com`, phone: `98765 4${String(3210 + i * 7)}`, createdAt: ago(95 - i * 11) }));

// customer, days ago, status, paid by, delivery, [product row, size, quantity]...
const ORDERS = [
    [0, 0.05, 'ORDER_PLACED', 'COD', 'STANDARD', [0, 'L', 1], [2, 'L', 2]], [3, 0.2, 'ORDER_PLACED', 'RAZORPAY', 'EXPRESS', [15, 'M', 1]], [5, 0.6, 'ORDER_PLACED', 'COD', 'STANDARD', [17, '4-5Y', 2], [18, '4-5Y', 1]],
    [1, 1.1, 'PACKING', 'RAZORPAY', 'STANDARD', [7, 'L', 1]], [2, 1.4, 'PACKING', 'COD', 'STANDARD', [9, 'S', 2]], [6, 2.2, 'SHIPPED', 'RAZORPAY', 'EXPRESS', [8, 'XL', 1], [5, '34', 1]], [4, 3.1, 'SHIPPED', 'COD', 'STANDARD', [0, 'M', 2]],
    [7, 4.0, 'OUT_FOR_DELIVERY', 'COD', 'STANDARD', [13, 'M', 1]], [0, 5.3, 'DELIVERED', 'COD', 'STANDARD', [2, 'L', 3]], [2, 6.1, 'DELIVERED', 'RAZORPAY', 'STANDARD', [11, 'M', 1], [9, 'M', 1]], [3, 6.8, 'CANCELLED', 'COD', 'STANDARD', [4, '32', 1]],
    [1, 8.5, 'DELIVERED', 'COD', 'STANDARD', [0, 'XL', 1]], [5, 10.2, 'DELIVERED', 'COD', 'STANDARD', [16, '6-7Y', 2]], [6, 13.0, 'DELIVERED', 'RAZORPAY', 'EXPRESS', [7, 'M', 1], [2, 'M', 2]], [0, 16.4, 'DELIVERED', 'RAZORPAY', 'STANDARD', [9, 'M', 1]], [4, 21.7, 'DELIVERED', 'COD', 'STANDARD', [5, '32', 2]], [2, 26.0, 'DELIVERED', 'COD', 'STANDARD', [12, 'M', 1]],
];

const order = ([who, days, status, paymentMethod, deliveryMethod, ...picks], n) => {
    const person = PEOPLE[who];
    const items = picks.map(([row, size, quantity], i) => { const p = demoProducts[row]; return { id: `i${n}-${i}`, productId: p.id, name: p.name, price: p.price, size, quantity }; });
    const subtotal = sum(items, (i) => i.price * i.quantity);
    const shippingFee = deliveryMethod === 'EXPRESS' ? 149 : subtotal >= 999 ? 0 : 49;
    const taxAmount = Math.round(subtotal * 5) / 100;
    const [firstName, lastName] = person.name.split(' ');
    return {
        id: `${(0x3fa9c1 + n * 7919).toString(16)}00-demo-${n}`, items, subtotal, discountAmount: 0, shippingFee, taxAmount, amount: subtotal + shippingFee + taxAmount, status, paymentMethod, deliveryMethod,
        payment: paymentMethod !== 'COD' || status === 'DELIVERED', createdAt: ago(days), updatedAt: ago(days / 2), user: { id: person.id, name: person.name, email: person.email },
        address: { firstName, lastName, street: `${12 + n}, Beach Road`, city: person.city, state: 'Tamil Nadu', zipcode: person.zipcode, phone: person.phone },
        ...(['SHIPPED', 'OUT_FOR_DELIVERY'].includes(status) && { carrier: 'Delhivery', trackingNumber: `1490 2231 88${70 + n}` }),
        ...(status === 'CANCELLED' && { cancelReason: 'Ordered the wrong size' }),
    };
};

const fresh = () => {
    const orders = ORDERS.map(order);
    return {
        out: false, orders, products: demoProducts.map((p) => ({ ...p })), settings: { ...demoSettings, pointsPerCurrencyUnit: 0.1, pointValueInCurrency: 0.25, referralSignupBonusPoints: 50, referralBonusPoints: 100 },
        returns: [{ id: 'r1', orderId: orders[9].id, type: 'EXCHANGE', reason: 'The trousers are a little long. Can I get size S instead?', status: 'REQUESTED', createdAt: ago(0.8) }, { id: 'r2', orderId: orders[8].id, type: 'RETURN', reason: 'One T-shirt has a loose thread at the neck.', status: 'APPROVED', adminNote: 'The courier picks it up on Monday.', createdAt: ago(2.5) }, { id: 'r3', orderId: orders[13].id, type: 'RETURN', reason: 'Too warm for our weather.', status: 'COMPLETED', adminNote: 'Money sent back by UPI.', createdAt: ago(9) }],
        questions: [{ id: 'q1', productId: demoProducts[7].id, question: 'Is this jacket waterproof?', user: PEOPLE[3], createdAt: ago(0.4) }, { id: 'q2', productId: demoProducts[0].id, question: 'Does the colour run in the first wash?', answer: 'No, but wash it on its own the first time to be safe.', user: PEOPLE[1], createdAt: ago(6) }],
        reviews: [{ id: 'v1', row: 2, rating: 5, comment: 'Soft cloth and true to size. Washed it four times and the colour is the same.', customerName: 'Priya Raman', createdAt: ago(3) }, { id: 'v2', row: 0, rating: 4, comment: 'Nice fit. Delivery took five days.', customerName: 'Imran Khan', createdAt: ago(7) }, { id: 'v3', row: 16, rating: 2, comment: 'Good jeans but the size was small for my son.', customerName: 'Fathima Begum', createdAt: ago(8) }],
        coupons: [{ id: 'k1', code: 'WELCOME10', type: 'PERCENT', value: 10, minOrderAmount: 0, maxDiscount: 300, usageLimit: null, timesUsed: 14, active: true, expiresAt: null }, { id: 'k2', code: 'PONGAL200', type: 'FLAT', value: 200, minOrderAmount: 1500, maxDiscount: null, usageLimit: 100, timesUsed: 6, active: true, expiresAt: ago(-20) }],
        banners: [{ id: 'b1', slot: 'HERO', title: 'Made for Chennai summers', subtitle: 'Open collars, light cotton', imageUrl: photo(14), linkUrl: '/shop', ctaLabel: 'Shop now', sortOrder: 0, active: true }, { id: 'b2', slot: 'PROMO', title: 'Going up to Ooty?', subtitle: 'Jackets from ₹1,599', imageUrl: photo(28), linkUrl: '/shop?collection=Hill station', ctaLabel: 'See jackets', sortOrder: 0, active: false }],
        collections: demoCollections.map((c, i) => ({ sortOrder: i, active: true, ...c, id: c.id || `c${i}` })),
        subscribers: PEOPLE.slice(0, 5).map((p, i) => ({ id: `s${i}`, email: p.email, createdAt: ago(i * 6 + 1) })),
        history: [{ id: 'h1', productId: demoProducts[2].id, delta: 40, newStock: 64, reason: 'New stock arrived', adjustedBy: { name: 'Sample owner' }, createdAt: ago(1.5) }, { id: 'h2', productId: demoProducts[1].id, delta: -2, newStock: 3, reason: 'Damaged', adjustedBy: { name: 'Sample owner' }, createdAt: ago(4) }],
        ledger: { u1: [{ id: 'l1', points: 126, reason: 'order_earned', createdAt: ago(5) }, { id: 'l2', points: 50, reason: 'referral_signup_bonus', createdAt: ago(90) }] },
        admins: [{ id: 'owner', name: 'Sample owner', email: 'owner@example.com', role: 'SUPER_ADMIN' }, { id: 'a2', name: 'Deepa Nair', email: 'deepa@example.com', role: 'ADMIN' }],
    };
};

let db;
try { db = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { db = fresh(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* lasts until reload */ } };

class Refuse extends Error { constructor(status, message) { super(message); this.status = status; } }
const must = (ok, status, message) => { if (!ok) throw new Refuse(status, message); };
const find = (rows, id, what = 'It') => { const row = rows.find((r) => r.id === id); must(row, 404, `${what} was not found`); return row; };

const live = () => db.orders.filter((o) => o.status !== 'CANCELLED');
const product = (id) => db.products.find((p) => p.id === id);
const withImages = (o) => ({ ...o, items: o.items.map((i) => ({ ...i, product: { images: product(i.productId)?.images } })) });
const perDay = (rows, days, make) => Array.from({ length: days }, (_, i) => { const date = ago(days - 1 - i).slice(0, 10); return { date, ...make(rows.filter((r) => r.createdAt.slice(0, 10) === date)) }; });
const group = (rows, key, make) => [...new Set(rows.map((r) => r[key]))].map((value) => make(value, rows.filter((r) => r[key] === value)));
const sold = () => db.products.map((p) => { const items = live().flatMap((o) => o.items).filter((i) => i.productId === p.id); return { product: p, quantitySold: sum(items, (i) => i.quantity), revenue: sum(items, (i) => i.quantity * i.price) }; }).filter((t) => t.quantitySold).sort((a, b) => b.quantitySold - a.quantitySold);
const customers = () => PEOPLE.map((p) => { const mine = live().filter((o) => o.user.id === p.id); return { ...p, orderCount: mine.length, totalSpend: sum(mine, (o) => o.amount) }; }).sort((a, b) => b.totalSpend - a.totalSpend);
const revenue = (rows) => sum(rows, (o) => o.amount);

// Uploaded photos live only in this tab: a real file is too big to keep here.
const fromForm = (data) => Object.fromEntries([...data.entries()].map(([k, v]) => [k, v instanceof Blob ? URL.createObjectURL(v) : v]));
const PRODUCT_NUMBERS = ['price', 'compareAtPrice', 'stock', 'gsm'];
function readProduct(b) {
    const photos = [...JSON.parse(b.existingImages || '[]'), b.image1, b.image2, b.image3, b.image4].filter(Boolean);
    const p = Object.fromEntries(Object.entries(b).filter(([k]) => !/^(image\d|existingImages)$/.test(k)).map(([k, v]) => [k, v === '' ? null : PRODUCT_NUMBERS.includes(k) ? Number(v) : ['sizes', 'sizeChart'].includes(k) ? JSON.parse(v) : k === 'bestseller' ? v === 'true' : v]));
    return { ...p, images: photos };
}
// Banners, collections and coupons all work the same way.
const shelf = (path, key, one, blank) => [
    ['get', `/api/${path}/admin/list`, () => ({ [key]: db[key] })],
    ['post', `/api/${path}/admin`, (_, b) => { const row = { ...blank, ...b, imageUrl: b.image || b.imageUrl, id: uid(), active: true }; db[key].push(row); return { [one]: row }; }],
    ['patch', `/api/${path}/admin/:id`, ([id], b) => ({ [one]: Object.assign(find(db[key], id), b, b.image ? { imageUrl: b.image } : {}) })],
    ['delete', `/api/${path}/admin/:id`, ([id]) => { db[key] = db[key].filter((r) => r.id !== id); return null; }],
];

const routes = [
    ['post', '/api/auth/refresh', () => ({ accessToken: db.out ? null : 'demo' })],
    ['get', '/api/auth/me', () => ({ user: db.admins[0] })],
    ['post', '/api/auth/login', () => { db.out = false; return { accessToken: 'demo', user: db.admins[0] }; }],
    ['post', '/api/auth/logout', () => { db.out = true; return null; }],
    ['get', '/api/dashboard/summary', () => ({
        totalRevenue: revenue(live()), totalOrders: live().length, pendingOrders: live().filter((o) => o.status !== 'DELIVERED').length, totalProducts: db.products.length, totalCustomers: PEOPLE.length, lowStockCount: db.products.filter((p) => p.stock <= 5).length,
        revenueLast7Days: perDay(live(), 7, (rows) => ({ revenue: revenue(rows) })), recentOrders: db.orders.slice(0, 5).map((o) => ({ ...o, customerName: o.user.name })), topProducts: sold().slice(0, 5),
    })],
    ['post', '/api/orders/admin/list', () => ({ orders: db.orders.map(withImages) })],
    ['post', '/api/orders/admin/status', (_, b) => { const o = find(db.orders, b.orderId, 'This order'); o.status = b.status; if (b.status === 'DELIVERED') o.payment = true; return { order: o }; }],
    ['post', '/api/orders/admin/tracking', (_, { orderId, ...b }) => ({ order: Object.assign(find(db.orders, orderId, 'This order'), b) })],
    ['get', '/api/products/list', () => ({ products: db.products })],
    ['get', '/api/products/:id', ([id]) => ({ product: find(db.products, id, 'This product') })],
    ['post', '/api/products/add', (_, b) => { const p = { ...readProduct(b), id: uid(), createdAt: new Date().toISOString() }; db.products.unshift(p); return { product: p }; }],
    ['patch', '/api/products/:id', ([id], b) => ({ product: Object.assign(find(db.products, id, 'This product'), readProduct(b)) })],
    ['post', '/api/products/remove', (_, b) => { db.products = db.products.filter((p) => p.id !== b.id); return null; }],
    ['get', '/api/inventory/activity', () => ({ adjustments: db.history.map((h) => ({ ...h, product: product(h.productId) })) })],
    ['post', '/api/inventory/adjust', (_, b) => { const p = find(db.products, b.productId, 'This product'); p.stock += b.delta; db.history.unshift({ id: uid(), ...b, newStock: p.stock, adjustedBy: db.admins[0], createdAt: new Date().toISOString() }); return { product: p }; }],
    ['get', '/api/returns/admin/list', () => ({ returnRequests: db.returns.map((r) => { const o = db.orders.find((x) => x.id === r.orderId); return { ...r, order: o, user: o.user }; }) })],
    ['patch', '/api/returns/admin/:id', ([id], b) => ({ returnRequest: Object.assign(find(db.returns, id), b) })],
    ['get', '/api/customers', (_, b, q) => { const rows = customers().filter((c) => !q.search || `${c.name} ${c.email}`.toLowerCase().includes(q.search.toLowerCase())); return { customers: rows, total: rows.length, page: 1, totalPages: 1 }; }],
    ['get', '/api/customers/:id', ([id]) => ({ customer: { ...find(customers(), id, 'This customer'), orders: db.orders.filter((o) => o.user.id === id) } })],
    ['get', '/api/loyalty/admin/:id', ([id]) => ({ ledger: db.ledger[id] || [], balance: sum(db.ledger[id] || [], (l) => l.points) })],
    ['post', '/api/loyalty/admin/adjust', (_, b) => { db.ledger[b.userId] = [{ id: uid(), points: b.points, reason: b.reason || 'admin_adjustment', createdAt: new Date().toISOString() }, ...(db.ledger[b.userId] || [])]; return null; }],
    ['get', '/api/questions/admin/list', () => ({ questions: db.questions.map((q) => ({ ...q, product: product(q.productId) })) })],
    ['patch', '/api/questions/admin/:id', ([id], b) => ({ question: Object.assign(find(db.questions, id), b) })],
    ['get', '/api/reviews/admin/list', () => ({ reviews: db.reviews.map((r) => ({ ...r, productName: demoProducts[r.row].name, productImage: demoProducts[r.row].images[0] })), total: db.reviews.length })],
    ['delete', '/api/reviews/admin/:id', ([id]) => { db.reviews = db.reviews.filter((r) => r.id !== id); return null; }],
    ['post', '/api/discounts/apply', (_, b) => {
        const rows = db.products.filter((p) => b.scope === 'ALL' || p[b.scope === 'CATEGORY' ? 'category' : 'subCategory'] === b.scopeValue);
        rows.forEach((p) => { const was = p.compareAtPrice || p.price; p.price = Math.max(1, Math.round(b.type === 'PERCENT' ? was * (1 - b.value / 100) : was - b.value)); p.compareAtPrice = was; });
        return { updated: rows.length };
    }],
    ['post', '/api/discounts/clear', (_, b) => { db.products.filter((p) => p.compareAtPrice && (b.scope === 'ALL' || b.productIds.includes(p.id))).forEach((p) => { p.price = p.compareAtPrice; p.compareAtPrice = null; }); return {}; }],
    ...shelf('coupons', 'coupons', 'coupon', { timesUsed: 0, minOrderAmount: 0 }), ...shelf('banners', 'banners', 'banner', {}), ...shelf('collections', 'collections', 'collection', {}),
    ['get', '/api/newsletter/admin/list', () => ({ subscribers: db.subscribers })],
    ['delete', '/api/newsletter/admin/:id', ([id]) => { db.subscribers = db.subscribers.filter((s) => s.id !== id); return null; }],
    ['get', '/api/reports/sales', (_, b, q) => ({
        totalRevenue: revenue(live()), totalOrders: live().length, totalDiscounts: 0, totalTax: sum(live(), (o) => o.taxAmount), byDay: perDay(live(), Number(q.days), (rows) => ({ revenue: revenue(rows), orders: rows.length })).filter((d) => d.orders),
        byPaymentMethod: group(live(), 'paymentMethod', (method, rows) => ({ method, revenue: revenue(rows), orders: rows.length })), byDeliveryMethod: group(live(), 'deliveryMethod', (method, rows) => ({ method, revenue: revenue(rows), orders: rows.length })),
    })],
    ['get', '/api/reports/products', () => ({ topSelling: sold().slice(0, 10), totalProducts: db.products.length, productsWithNoSales: db.products.length - sold().length, byCategory: group(db.products, 'category', (category, rows) => ({ category, productCount: rows.length, totalStock: sum(rows, (p) => p.stock) })) })],
    ['get', '/api/reports/customers', () => ({ totalCustomers: PEOPLE.length, repeatCustomers: customers().filter((c) => c.orderCount > 1).length, newCustomersByDay: perDay(PEOPLE, 30, (rows) => ({ count: rows.length })), topSpenders: customers().slice(0, 5).map((customer) => ({ customer, ...customer })) })],
    ['get', '/api/reports/inventory', () => ({ totalStockValue: sum(db.products, (p) => p.stock * p.price), totalUnits: sum(db.products, (p) => p.stock), lowStockCount: db.products.filter((p) => p.stock > 0 && p.stock <= 5).length, outOfStockCount: db.products.filter((p) => !p.stock).length, byCategory: group(db.products, 'category', (category, rows) => ({ category, units: sum(rows, (p) => p.stock), productCount: rows.length })) })],
    ['get', '/api/settings', () => ({ settings: db.settings })],
    ['get', '/api/settings/public', () => ({ settings: { paymentMethods: { razorpay: false, stripe: false } } })],
    ['patch', '/api/settings', (_, b) => ({ settings: Object.assign(db.settings, b) })],
    ['get', '/api/admin-users', () => ({ admins: db.admins })],
    ['post', '/api/admin-users/promote', (_, b) => { const p = PEOPLE.find((x) => x.email === b.email); must(p, 404, 'Nobody with this email has an account in the store'); db.admins.push({ id: p.id, name: p.name, email: p.email, role: 'ADMIN' }); return null; }],
    ['delete', '/api/admin-users/:id', ([id]) => { db.admins = db.admins.filter((a) => a.id !== id); return null; }],
].map(([method, path, run]) => ({ method, run, match: new RegExp(`^${path.replace(/\/:\w+/g, '/([^/]+)')}$`) }));

async function adapter(config) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    const path = (config.url || '').split('?')[0];
    const body = config.data instanceof FormData ? fromForm(config.data) : typeof config.data === 'string' && config.data ? JSON.parse(config.data) : config.data || {};
    const reply = (status, data) => ({ data, status, statusText: '', headers: {}, config });
    const route = routes.find((r) => r.method === config.method && r.match.test(path));
    try {
        must(route, 404, 'This is not part of the sample panel');
        const data = route.run(path.match(route.match).slice(1), body, config.params || {});
        save();
        return reply(200, { success: true, data, message: '' });
    } catch (error) {
        if (!(error instanceof Refuse)) console.error('Sample panel:', error);
        throw new AxiosError(error.message, 'ERR', config, null, reply(error.status || 500, { success: false, message: error.message }));
    }
}

export function installDemo() {
    api.defaults.adapter = adapter;
}

// Opening a preview with ?phones=/orders,/products shows those pages side by
// side at the size of a phone, for checking the design.
export function showPhones() {
    const params = new URLSearchParams(window.location.search);
    const pages = params.get('phones');
    if (!pages) return false;
    db = fresh();
    save();
    document.body.style.cssText = 'display:flex;gap:16px;padding:16px;background:#C9CDE0';
    const title = document.createElement('p');
    title.textContent = 'Opening the pages';
    document.body.append(title);
    setTimeout(() => {
        title.remove();
        for (const src of pages.split(',')) {
            const frame = document.createElement('iframe');
            // {order} stands for the first sample order, {product} for a product.
            frame.src = src.replace('{order}', db.orders[3].id).replace('{product}', db.products[0].id);
            frame.title = src;
            frame.style.cssText = `width:${Number(params.get('wide')) || 390}px;height:${Number(params.get('tall')) || 844}px;border:0;background:#fff;flex:none`;
            if (params.get('scroll')) frame.addEventListener('load', () => setTimeout(() => frame.contentWindow.scrollTo(0, Number(params.get('scroll'))), 2500));
            document.body.append(frame);
        }
    }, 3000);
    return true;
}
