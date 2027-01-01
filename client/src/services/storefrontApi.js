import { publicApi } from '../lib/apiClient';

// Products, banners, collections and store settings in one request.
export async function fetchStorefront() {
    const res = await publicApi.get('/api/storefront');
    return res.data.data;
}
