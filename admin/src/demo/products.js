// Sample clothes for previews only. Never part of a production build.
const files = import.meta.glob('./photos/*.webp', { eager: true, import: 'default', query: '?url' });
export const photo = (n) => files[`./photos/p${n}.webp`];

const CHART_TOP = [{ size: 'S', chest: '38 in', length: '27 in' }, { size: 'M', chest: '40 in', length: '28 in' }, { size: 'L', chest: '42 in', length: '29 in' }, { size: 'XL', chest: '44 in', length: '30 in' }];
const CHART_BOTTOM = [{ size: '30', waist: '30 in', length: '39 in' }, { size: '32', waist: '32 in', length: '40 in' }, { size: '34', waist: '34 in', length: '40 in' }, { size: '36', waist: '36 in', length: '41 in' }];
const TOPS = ['S', 'M', 'L', 'XL'];
const BOTTOMS = ['30', '32', '34', '36'];
const KIDS = ['2-3Y', '4-5Y', '6-7Y', '8-9Y'];

const rows = [
    // photo, name, category, type, price, was, stock, sizes, colour, fabric, extra
    [14, 'Navy open collar cotton shirt', 'Men', 'Shirts', 899, 1299, 18, TOPS, 'Navy', 'Cotton', { bestseller: true, rating: 4.6, reviews: 28, collectionName: 'Chennai summer' }],
    [39, 'Cream printed casual shirt', 'Men', 'Shirts', 1049, null, 3, TOPS, 'Cream', 'Cotton', { rating: 4.3, reviews: 12, collectionName: 'Chennai summer' }],
    [12, 'White everyday T-shirt', 'Men', 'T-shirts', 399, 599, 64, TOPS, 'White', 'Cotton', { bestseller: true, rating: 4.7, reviews: 83 }],
    [2, 'Peach polo T-shirt', 'Men', 'T-shirts', 749, null, 22, TOPS, 'Peach', 'Cotton', { rating: 4.2, reviews: 9 }],
    [15, 'Navy slim trousers', 'Men', 'Trousers', 1199, 1499, 15, BOTTOMS, 'Navy', 'Cotton blend', { rating: 4.4, reviews: 17 }],
    [7, 'Black straight trousers', 'Men', 'Trousers', 1099, null, 26, BOTTOMS, 'Black', 'Cotton blend', { bestseller: true }],
    [10, 'Grey cargo joggers', 'Men', 'Trousers', 1349, 1799, 9, BOTTOMS, 'Grey', 'Cotton', {}],
    [28, 'Mustard puffer jacket', 'Men', 'Jackets', 2299, 3299, 7, TOPS, 'Mustard', 'Polyester', { rating: 4.8, reviews: 31, bestseller: true, collectionName: 'Hill station' }],
    [46, 'Navy zip jacket', 'Men', 'Jackets', 2499, null, 11, TOPS, 'Navy', 'Polyester', { collectionName: 'Hill station' }],
    [1, 'Purple floral off-shoulder top', 'Women', 'Tops', 799, 1199, 14, TOPS, 'Purple', 'Viscose', { bestseller: true, rating: 4.5, reviews: 42, collectionName: 'Chennai summer' }],
    [20, 'Black and white printed palazzo', 'Women', 'Trousers', 949, null, 20, TOPS, 'Black', 'Viscose', { rating: 4.1, reviews: 8 }],
    [22, 'Teal wide leg trousers', 'Women', 'Trousers', 1149, 1449, 12, TOPS, 'Teal', 'Crepe', { rating: 4.4, reviews: 15 }],
    [26, 'Light blue denim jacket', 'Women', 'Jackets', 1899, null, 0, TOPS, 'Blue', 'Denim', {}],
    [21, 'Maroon fleece jacket', 'Women', 'Jackets', 1599, 2199, 5, TOPS, 'Maroon', 'Fleece', { rating: 4.6, reviews: 19, collectionName: 'Hill station' }],
    [36, 'Blush puffer jacket', 'Women', 'Jackets', 2699, null, 8, TOPS, 'Pink', 'Polyester', { collectionName: 'Hill station' }],
    [51, 'Rose satin bomber', 'Women', 'Jackets', 1999, 2499, 10, TOPS, 'Pink', 'Satin', { bestseller: true }],
    [43, 'Kids relaxed jeans', 'Kids', 'Jeans', 849, null, 30, KIDS, 'Blue', 'Denim', { rating: 4.5, reviews: 22 }],
    [47, 'Kids pink joggers', 'Kids', 'Joggers', 549, 799, 25, KIDS, 'Pink', 'Cotton', { bestseller: true }],
    [49, 'Kids star leggings', 'Kids', 'Leggings', 399, null, 41, KIDS, 'Black', 'Cotton', {}],
    [50, 'Kids green crinkle trousers', 'Kids', 'Trousers', 649, 899, 16, KIDS, 'Green', 'Cotton', {}],
];

const day = 86400000;
export const demoProducts = rows.map(([n, name, category, subCategory, price, compareAtPrice, stock, sizes, color, fabric, extra], i) => ({
    id: `demo-${n}`, name, category, subCategory, price, compareAtPrice, stock, sizes, color, fabric,
    description: `${name} in soft ${fabric.toLowerCase()} that stays comfortable all day. Easy to wash and easy to wear with what you already own.`,
    images: [photo(n)], sku: `WW-${100 + n}`, fabricComposition: fabric === 'Cotton' ? '100% cotton' : null, gsm: fabric === 'Cotton' ? 180 : null,
    careInstructions: 'Machine wash cold with similar colours.\nDry in the shade.\nWarm iron if needed.',
    sizeChart: sizes === TOPS ? CHART_TOP : sizes === BOTTOMS ? CHART_BOTTOM : null,
    bestseller: Boolean(extra.bestseller), averageRating: extra.rating || 0, reviewCount: extra.reviews || 0, collectionName: extra.collectionName || null,
    createdAt: new Date(Date.now() - ((i * 7) % 20) * day).toISOString(),
}));

export const demoCollections = [
    { id: 'c1', name: 'Chennai summer', description: 'Light cloth for hot days', imageUrl: null, active: true },
    { id: 'c2', name: 'Hill station', description: 'Jackets for Ooty and Kodaikanal', imageUrl: null, active: true },
];

export const demoSettings = {
    storeName: "Webfarm's Wear", supportEmail: 'support@webfarmswear.com', supportPhone: '+91 8248566678', address: '3/12, Royal Street, Chennai',
    currencySymbol: '₹', taxRatePercent: 5, standardShippingFee: 49, expressShippingFee: 149, freeShippingThreshold: 999, socialInstagram: '', socialFacebook: '',
    announcement: '', returnWindowDays: 7, pointsPerCurrencyUnit: 0.1, pointValueInCurrency: 0.25, paymentMethods: { cod: true, stripe: false, razorpay: false }, razorpayKeyId: null,
};
