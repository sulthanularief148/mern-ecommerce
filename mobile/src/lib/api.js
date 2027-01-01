import axios, { create } from 'axios';
import { API_URL } from './config';

// How login works (same as the web store):
// - After login the server returns a short-lived "access token". We keep it
//   in memory only and send it on every request as "Authorization: Bearer".
// - The server also sets a long-lived "refresh token" cookie. The phone's
//   own network layer stores that cookie and sends it back automatically,
//   so when the access token expires we call /api/auth/refresh to get a new
//   one, and the customer stays logged in after closing the app.
let accessToken = null;
let onAuthLost = () => {};

export function setAccessToken(token) {
    accessToken = token;
}

export function getAccessToken() {
    return accessToken;
}

// ShopContext uses this to log the user out in the UI if a refresh fails.
export function setAuthLostListener(listener) {
    onAuthLost = listener;
}

export const api = create({
    baseURL: API_URL,
    withCredentials: true,
    timeout: 30000,
});

api.interceptors.request.use((config) => {
    if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
});

let refreshPromise = null;

// Several requests can fail at once; they all wait for the same refresh.
export function refreshAccessToken() {
    if (!refreshPromise) {
        refreshPromise = axios
            .post(`${API_URL}/api/auth/refresh`, {}, { withCredentials: true, timeout: 30000 })
            .then((res) => {
                const token = res.data?.data?.accessToken || null;
                setAccessToken(token);
                return { token, user: res.data?.data?.user || null };
            })
            .finally(() => {
                refreshPromise = null;
            });
    }
    return refreshPromise;
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const RETRY_AFTER = [800, 2500];

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const original = error.config;

        // The server sleeps when nobody is using it, and its first answer
        // after that can fail. Reading again is harmless, so quietly try
        // twice more. Anything that changes data is never sent twice.
        const attempt = original?._attempt || 0;
        const asleep = !error.response || [502, 503, 504].includes(error.response.status);
        if (asleep && original?.method === 'get' && attempt < RETRY_AFTER.length) {
            original._attempt = attempt + 1;
            await wait(RETRY_AFTER[attempt]);
            return api(original);
        }

        const isAuthCall = original?.url?.includes('/api/auth/');
        if (error.response?.status === 401 && original && !original._retry && !isAuthCall) {
            original._retry = true;
            try {
                const { token } = await refreshAccessToken();
                if (token) {
                    original.headers.Authorization = `Bearer ${token}`;
                    return api(original);
                }
            } catch {
                setAccessToken(null);
                onAuthLost();
            }
        }
        return Promise.reject(error);
    }
);

// Turns any API error into one readable sentence for the user.
export function errorMessage(error, fallback = 'Something went wrong. Please try again.') {
    const data = error?.response?.data;
    if (data?.errors && typeof data.errors === 'object') {
        const first = Object.values(data.errors).flat().find(Boolean);
        if (first) return first;
    }
    if (data?.message) return data.message;
    if (error?.code === 'ECONNABORTED') return 'The server took too long to answer. Please try again.';
    if (error?.message === 'Network Error') return 'No connection. Check your internet and try again.';
    return fallback;
}
