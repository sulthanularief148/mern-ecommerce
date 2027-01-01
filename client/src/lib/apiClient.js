import axios from 'axios';

const backendurl = import.meta.env.VITE_BACKEND_URL || '';
const TIMEOUT = 35000;

// The access token lives in memory only (module-level variable), never in
// localStorage/sessionStorage: that's what keeps it safe from XSS reading
// it off disk. The refresh token is an httpOnly cookie the browser handles
// automatically; withCredentials lets it round-trip on every request.
let accessToken = null;
let onAuthChange = () => {};

export function setAccessToken(token) {
    accessToken = token;
}

export function getAccessToken() {
    return accessToken;
}

// Lets ShopContext react to forced logouts (refresh failed) without this
// module needing to know anything about React state.
export function setAuthChangeListener(listener) {
    onAuthChange = listener;
}

export const api = axios.create({ baseURL: backendurl, withCredentials: true, timeout: TIMEOUT });

// For calls that are the same for every visitor: no cookie, no login header,
// so Vercel's network can answer them without waking the server.
export const publicApi = axios.create({ baseURL: backendurl, timeout: TIMEOUT });

api.interceptors.request.use((config) => {
    if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
    return config;
});

let refreshPromise = null;

// Resolves to the new token, or null when nobody is signed in on this browser.
export function refreshAccessToken() {
    if (!refreshPromise) {
        refreshPromise = api
            .post('/api/auth/refresh', {})
            .then((res) => {
                const token = res.data?.data?.accessToken || null;
                setAccessToken(token);
                return token;
            })
            .finally(() => {
                refreshPromise = null;
            });
    }
    return refreshPromise;
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const RETRY_DELAYS = [800, 2500];

// The server sleeps when nobody is shopping, and its first answer after that
// can time out. Reading again is harmless, so GET requests quietly try twice
// more. Anything that changes data is never repeated on its own.
async function retryReads(error, client) {
    const config = error.config;
    const status = error.response?.status;
    const temporary = !error.response || [502, 503, 504].includes(status);
    const attempt = config?._attempt || 0;
    if (!config || config.method !== 'get' || !temporary || attempt >= RETRY_DELAYS.length) return null;
    config._attempt = attempt + 1;
    await wait(RETRY_DELAYS[attempt]);
    return client(config);
}

publicApi.interceptors.response.use(undefined, async (error) => {
    const again = await retryReads(error, publicApi);
    if (again) return again;
    throw error;
});

api.interceptors.response.use(undefined, async (error) => {
    const original = error.config;
    const isAuthEndpoint = original?.url?.includes('/api/auth/');

    if (error.response?.status === 401 && original && !original._retry && !(isAuthEndpoint && !original.url.endsWith('/me'))) {
        original._retry = true;
        let token = null;
        try {
            token = await refreshAccessToken();
        } catch {
            setAccessToken(null);
            onAuthChange(null);
        }
        if (token) return api(original);
        throw error;
    }

    const again = await retryReads(error, api);
    if (again) return again;
    throw error;
});

export { backendurl };
