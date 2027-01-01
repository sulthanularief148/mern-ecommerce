export const money = (value) => { const n = Math.round(Number(value || 0) * 100) / 100; return `₹${n.toLocaleString('en-IN', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`; };

export const count = (n, one, many = `${one}s`) => `${Number(n || 0).toLocaleString('en-IN')} ${Number(n) === 1 ? one : many}`;

export const dateTime = (value) => new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export const orderNo = (id) => id.slice(0, 8).toUpperCase();

// Small version of a hosted photo, so long lists load fast on a phone.
export const thumb = (url) => (url?.includes('res.cloudinary.com') && url.includes('/upload/') ? url.replace('/upload/', '/upload/w_200,h_250,c_fill,g_center,q_auto,f_auto/') : url);
