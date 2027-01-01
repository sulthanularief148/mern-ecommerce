import { api } from '../lib/apiClient';

export async function fetchAddresses() {
    const res = await api.get('/api/addresses');
    return res.data.data.addresses;
}

export async function createAddress(address) {
    const res = await api.post('/api/addresses', address);
    return res.data.data.address;
}

export async function updateAddress(id, changes) {
    const res = await api.patch(`/api/addresses/${id}`, changes);
    return res.data.data.address;
}

export async function deleteAddress(id) {
    await api.delete(`/api/addresses/${id}`);
}
