import { api } from './apiClient';

// The server sends all orders in one answer. Keeping the last one lets an
// order open at once from the list.
let last = null;

export const lastOrders = () => last;

export async function fetchOrders() {
    last = (await api.post('/api/orders/admin/list')).data.data.orders || [];
    return last;
}
