import { useCallback, useEffect, useState } from 'react';
import { handleAxiosError } from '../../utils/handleAxiosError';

// Loads something for a page: { data, error, loading, reload, setData }.
export function useLoad(load, ready = true) {
    const [state, setState] = useState({ data: null, error: '', loading: true });
    const reload = useCallback(async () => {
        setState((s) => ({ ...s, error: '', loading: true }));
        try {
            const data = await load();
            setState({ data, error: '', loading: false });
        } catch (error) {
            setState((s) => ({ ...s, error: handleAxiosError(error, 'Please try again.'), loading: false }));
        }
    }, [load]);
    useEffect(() => { if (ready) reload(); }, [ready, reload]);
    const setData = useCallback((data) => setState((s) => ({ ...s, data: typeof data === 'function' ? data(s.data) : data })), []);
    return { ...state, reload, setData };
}
