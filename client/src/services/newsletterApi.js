import { api } from '../lib/apiClient';

export async function subscribe(email) {
    const res = await api.post('/api/newsletter', { email });
    return res.data.message;
}
