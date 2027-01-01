import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useShop } from '../context/ShopContext';

// For pages that need an account: sends visitors to sign in, then back here.
// Returns true once someone is signed in.
export function useSignedIn() {
    const { user, authReady } = useShop();
    const navigate = useNavigate();
    const { pathname, search } = useLocation();
    useEffect(() => {
        if (authReady && !user) navigate(`/login?next=${encodeURIComponent(pathname + search)}`, { replace: true });
    }, [authReady, user, navigate, pathname, search]);
    return Boolean(authReady && user);
}
