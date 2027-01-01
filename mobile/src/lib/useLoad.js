import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { errorMessage } from './api';

// Loads something from the server each time the screen is opened.
// "load" must be wrapped in useCallback (or be defined outside the screen).
export function useLoad(load, ready = true) {
    const [data, setData] = useState(null);
    const [error, setError] = useState('');

    const reload = useCallback(async () => {
        setError('');
        try {
            setData(await load());
        } catch (e) {
            setError(errorMessage(e, 'Please try again.'));
        }
    }, [load]);

    useFocusEffect(useCallback(() => { if (ready) reload(); }, [ready, reload]));

    return { data, setData, error, reload };
}
