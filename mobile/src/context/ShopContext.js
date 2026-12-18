import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { setAccessToken, setAuthLostListener, refreshAccessToken, errorMessage } from '../lib/api';
import * as svc from '../lib/services';
import { colors } from '../lib/theme';

// ShopContext is the app's shared memory: who is logged in, the product
// list, the cart, the wishlist and the store settings. Any screen can read
// it with useShop(). It mirrors client/src/context/ShopContext.jsx.
const ShopContext = createContext(null);

export function useShop() {
    return useContext(ShopContext);
}

export function ShopProvider({ children }) {
    const [user, setUser] = useState(null);
    const [authReady, setAuthReady] = useState(false);
    const [products, setProducts] = useState([]);
    const [productsLoaded, setProductsLoaded] = useState(false);
    const [productsError, setProductsError] = useState('');
    const [cartItems, setCartItems] = useState([]);
    const [wishlist, setWishlist] = useState([]);
    const [settings, setSettings] = useState(null);
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [deliveryMethod, setDeliveryMethod] = useState('STANDARD');

    // ---- Small message bar at the bottom of the screen ("toast") ----
    const [toast, setToast] = useState(null);
    const [toastOpacity] = useState(() => new Animated.Value(0));
    const toastTimer = useRef(null);
    const showToast = useCallback((message, type = 'info') => {
        setToast({ message, type });
        clearTimeout(toastTimer.current);
        Animated.timing(toastOpacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
        toastTimer.current = setTimeout(() => {
            Animated.timing(toastOpacity, { toValue: 0, duration: 220, useNativeDriver: true }).start(() => setToast(null));
        }, 2600);
    }, [toastOpacity]);

    // ---- Products and settings ----
    const loadProducts = useCallback(async () => {
        setProductsError('');
        try {
            setProducts(await svc.fetchProducts());
        } catch (error) {
            setProductsError(errorMessage(error, 'Could not load products.'));
        } finally {
            setProductsLoaded(true);
        }
    }, []);

    useEffect(() => {
        loadProducts();
        svc.fetchPublicSettings().then(setSettings).catch(() => {});
    }, [loadProducts]);

    // ---- Cart and wishlist (only for logged-in users) ----
    const loadCart = useCallback(async () => {
        try {
            setCartItems(await svc.fetchCart());
        } catch {
            // keep the old cart on screen if the network blips
        }
    }, []);

    const loadWishlist = useCallback(async () => {
        try {
            setWishlist(await svc.fetchWishlist());
        } catch {
            // same as above
        }
    }, []);

    const clearSession = useCallback(() => {
        setUser(null);
        setCartItems([]);
        setWishlist([]);
        setAppliedCoupon(null);
    }, []);

    // On app start, try to log back in with the saved refresh cookie.
    useEffect(() => {
        setAuthLostListener(clearSession);
        (async () => {
            try {
                const { token } = await refreshAccessToken();
                if (token) setUser(await svc.fetchMe());
            } catch {
                setAccessToken(null);
            } finally {
                setAuthReady(true);
            }
        })();
    }, [clearSession]);

    useEffect(() => {
        if (user) {
            loadCart();
            loadWishlist();
        }
    }, [user, loadCart, loadWishlist]);

    const login = async (credentials) => {
        const u = await svc.login(credentials);
        setUser(u);
        return u;
    };

    const register = async (details) => {
        const u = await svc.register(details);
        setUser(u);
        return u;
    };

    const logout = async () => {
        try {
            await svc.logout();
        } catch {
            // even if the server call fails, forget the user on this phone
        }
        clearSession();
    };

    // Returns false when the user must log in first, so the screen can
    // send them to the login page.
    const addToCart = async (productId, size) => {
        if (!user) return false;
        try {
            await svc.addCartItem({ productId, size, quantity: 1 });
            await loadCart();
            showToast('Added to cart', 'success');
        } catch (error) {
            showToast(errorMessage(error, 'Could not add to cart'), 'error');
        }
        return true;
    };

    const updateQuantity = async (itemId, quantity) => {
        try {
            if (quantity <= 0) await svc.removeCartItem(itemId);
            else await svc.updateCartItem(itemId, quantity);
            await loadCart();
        } catch (error) {
            showToast(errorMessage(error, 'Could not update the cart'), 'error');
        }
    };

    const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const cartAmount = cartItems.reduce((sum, item) => sum + Number(item.product?.price || 0) * item.quantity, 0);

    const applyCoupon = async (code) => {
        try {
            const result = await svc.validateCoupon(code, cartAmount);
            setAppliedCoupon(result);
            showToast(`Coupon ${result.code} applied`, 'success');
            return result;
        } catch (error) {
            setAppliedCoupon(null);
            showToast(errorMessage(error, 'That coupon code is not valid'), 'error');
            return null;
        }
    };

    const isWishlisted = (productId) => wishlist.some((item) => item.productId === productId);

    const toggleWishlist = async (productId) => {
        if (!user) return false;
        try {
            if (isWishlisted(productId)) {
                await svc.removeFromWishlist(productId);
                showToast('Removed from wishlist');
            } else {
                await svc.addToWishlist(productId);
                showToast('Saved to wishlist', 'success');
            }
            await loadWishlist();
        } catch (error) {
            showToast(errorMessage(error, 'Could not update the wishlist'), 'error');
        }
        return true;
    };

    const value = {
        user, setUser, authReady, login, register, logout,
        products, productsLoaded, productsError, loadProducts,
        settings,
        cartItems, cartCount, cartAmount, loadCart, addToCart, updateQuantity,
        appliedCoupon, applyCoupon, removeCoupon: () => setAppliedCoupon(null),
        deliveryMethod, setDeliveryMethod,
        wishlist, isWishlisted, toggleWishlist, loadWishlist,
        showToast,
    };

    return (
        <ShopContext.Provider value={value}>
            {children}
            {toast && <Toast toast={toast} opacity={toastOpacity} />}
        </ShopContext.Provider>
    );
}

function Toast({ toast, opacity }) {
    const insets = useSafeAreaInsets();
    const background = toast.type === 'error' ? colors.danger : toast.type === 'success' ? colors.navy : colors.ink;
    return (
        <Animated.View pointerEvents="none" style={[styles.toast, { opacity, bottom: insets.bottom + 72, backgroundColor: background }]}>
            <Text style={styles.toastText}>{toast.message}</Text>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    toast: {
        position: 'absolute',
        left: 20,
        right: 20,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 12,
    },
    toastText: { color: '#fff', fontSize: 14, textAlign: 'center' },
});
