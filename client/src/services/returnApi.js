import { api } from '../lib/apiClient';

// type: 'RETURN' or 'EXCHANGE'
export async function createReturn(orderId, { type, reason }) {
    const res = await api.post('/api/returns', { orderId, type, reason });
    return res.data.data.returnRequest;
}

export async function fetchMyReturns() {
    const res = await api.get('/api/returns/mine');
    return res.data.data.returnRequests;
}
