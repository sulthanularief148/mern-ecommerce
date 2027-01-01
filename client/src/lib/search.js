// Finds products whose name, category or details contain every word typed.
// Names that start with the word come first.
export function searchProducts(products, text) {
    const words = text.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return products
        .map((p) => {
            const name = p.name.toLowerCase();
            const rest = [p.category, p.subCategory, p.color, p.fabric, p.pattern, p.occasion, p.collectionName, p.description].filter(Boolean).join(' ').toLowerCase();
            let score = 0;
            for (const word of words) {
                // "shirts" should also find "shirt".
                const stem = word.length > 3 && word.endsWith('s') ? word.slice(0, -1) : word;
                if (new RegExp(`(^|\\W)${stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(name)) score += 3;
                else if (name.includes(stem)) score += 2;
                else if (rest.includes(stem)) score += 1;
                else return null;
            }
            return { p, score };
        })
        .filter(Boolean)
        .sort((a, b) => b.score - a.score)
        .map(({ p }) => p);
}

const KEY = 'webfarmswear_searches';

export function recentSearches() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
}

export function rememberSearch(text) {
    const value = text.trim();
    if (value.length < 2) return;
    try { localStorage.setItem(KEY, JSON.stringify([value, ...recentSearches().filter((s) => s.toLowerCase() !== value.toLowerCase())].slice(0, 6))); } catch { /* not essential */ }
}

export function clearSearches() {
    try { localStorage.removeItem(KEY); } catch { /* not essential */ }
}
