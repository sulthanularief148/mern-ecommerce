// Turns any API error into one sentence a shopper can act on.
export const handleAxiosError = (error, fallbackMessage = 'Something went wrong. Please try again.') => {
    const data = error?.response?.data;
    // Form errors come back per field: show the first one, it says what to fix.
    if (data?.errors && typeof data.errors === 'object') {
        const first = Object.values(data.errors).flat().find(Boolean);
        if (first) return first;
    }
    if (error?.response?.status === 429) return data?.message || 'Too many tries. Wait a few minutes, then try again.';
    if (data?.message && error.response.status < 500) return data.message;
    if (error?.code === 'ECONNABORTED') return 'The store took too long to answer. Please try again.';
    if (error && !error.response) return "Can't reach the store. Check your internet and try again.";
    return fallbackMessage;
};
