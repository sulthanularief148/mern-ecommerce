export const MENU = [
    { title: 'Sell', items: [
        { to: '/orders', icon: 'box', label: 'Orders' },
        { to: '/returns', icon: 'returns', label: 'Returns' },
        { to: '/customers', icon: 'users', label: 'Customers' },
        { to: '/questions', icon: 'chat', label: 'Questions' },
        { to: '/reviews', icon: 'star', label: 'Reviews' },
    ] },
    { title: 'Products', items: [
        { to: '/products', icon: 'shop', label: 'Products' },
        { to: '/stock', icon: 'layers', label: 'Stock' },
        { to: '/collections', icon: 'gift', label: 'Collections' },
    ] },
    { title: 'Offers', items: [
        { to: '/discounts', icon: 'tag', label: 'Sale prices' },
        { to: '/coupons', icon: 'ticket', label: 'Coupons' },
        { to: '/banners', icon: 'image', label: 'Banners' },
        { to: '/newsletter', icon: 'mail', label: 'Email list' },
    ] },
    { title: 'Store', items: [
        { to: '/reports', icon: 'chart', label: 'Reports' },
        { to: '/settings', icon: 'settings', label: 'Settings' },
        { to: '/team', icon: 'shield', label: 'Admins', superOnly: true },
    ] },
];

export const menuFor = (user) => MENU.map((g) => ({ ...g, items: g.items.filter((i) => !i.superOnly || user.role === 'SUPER_ADMIN') }));

export const STORE_URL = import.meta.env.VITE_STORE_URL || 'https://mern-ecommerce-frontend-blush.vercel.app';
