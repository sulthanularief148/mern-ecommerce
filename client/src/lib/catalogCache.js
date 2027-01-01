// Remembers the last catalogue this browser saw, so coming back shows
// products at once while the fresh ones load. Prices and stock are always
// checked again by the server before an order is placed.
const KEY = 'webfarmswear_catalog_v1';

export function readCatalog() {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
        return saved?.products?.length ? saved : null;
    } catch {
        return null;
    }
}

export function writeCatalog(data) {
    try {
        localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
        // Storage full or blocked: the store just loads normally next time.
    }
}
