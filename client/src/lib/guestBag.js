// The bag of someone who hasn't signed in yet. It lives in this browser and
// moves into their account as soon as they sign in.
const KEY = 'webfarmswear_bag';

export function readGuestBag() {
    try {
        const items = JSON.parse(localStorage.getItem(KEY) || '[]');
        return Array.isArray(items) ? items : [];
    } catch {
        return [];
    }
}

export function writeGuestBag(items) {
    try {
        if (items.length) localStorage.setItem(KEY, JSON.stringify(items));
        else localStorage.removeItem(KEY);
    } catch {
        // Private browsing: the bag then lasts until the tab closes.
    }
}
