import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { setAccessToken, setAuthLostListener, refreshAccessToken, errorMessage } from '../lib/api';
import * as svc from '../lib/services';
import { readNote, writeNote } from '../lib/storage';
import { money } from '../lib/checkout';
import { T } from '../components/ui';
import { colors, radius } from '../lib/theme';

// ShopContext is the app's shared memory: the products, who is signed in, the
// bag, saved items and the store settings. Any screen can read it with
// useShop(). It mirrors client/src/context/ShopContext.jsx.
const ShopContext = createContext(null);

export function useShop() {
    return useContext(ShopContext);
}

const EMPTY = { products: [], banners: [], collections: [], settings: null };
const CATEGORY_ORDER = ['Men', 'Women', 'Kids', 'Accessories'];
const guestId = (productId, size) => `guest:${productId}:${size}`;

export function ShopProvider({ children }) {
    // ---- Small message bar at the bottom of the screen ("toast") ----
    const [toast, setToast] = useState(null);
    const [toastOpacity] = useState(() => new Animated.Value(0));
    const toastTimer = useRef(null);
    // link: a screen to open when the message is tapped.
    const showToast = useCallback((message, type = 'info', link = '') => {
        setToast({ message, type, link });
        clearTimeout(toastTimer.current);
        Animated.timing(toastOpacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
        toastTimer.current = setTimeout(() => {
            Animated.timing(toastOpacity, { toValue: 0, duration: 220, useNativeDriver: true }).start(() => setToast(null));
        }, 3000);
    }, [toastOpacity]);

    // ---- Products, banners and settings ----
    // The last answer is kept on the phone, so the shop opens at once while
    // the newest prices load.
    const [catalog, setCatalog] = useState(() => readNote('catalog', EMPTY));
    const [status, setStatus] = useState(() => (catalog.products.length ? 'ready' : 'loading')); // loading | ready | error
    const [loadError, setLoadError] = useState('');

    const loadCatalog = useCallback(async () => {
        setStatus((s) => (s === 'error' ? 'loading' : s));
        try {
            const data = await svc.fetchStorefront();
            setCatalog(data);
            writeNote('catalog', data);
            setStatus('ready');
        } catch (error) {
            setLoadError(errorMessage(error, "The products didn't load."));
            setStatus((s) => (s === 'ready' ? s : 'error'));
        }
    }, []);

    useEffect(() => { loadCatalog(); }, [loadCatalog]);

    const { products, banners, collections, settings } = catalog;
    const categories = useMemo(() => {
        const rank = (c) => (CATEGORY_ORDER.includes(c) ? CATEGORY_ORDER.indexOf(c) : CATEGORY_ORDER.length);
        return [...new Set(products.map((p) => p.category).filter(Boolean))].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
    }, [products]);

    // ---- Account ----
    const [user, setUser] = useState(null);
    const [authReady, setAuthReady] = useState(false);
    const [accountBag, setAccountBag] = useState([]);
    const [accountLoaded, setAccountLoaded] = useState(false);
    const [guestBag, setGuestBag] = useState(() => readNote('bag', []));
    const [wishlist, setWishlist] = useState([]);
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [deliveryMethod, setDeliveryMethod] = useState('STANDARD');

    const loadCart = useCallback(async () => {
        try {
            setAccountBag(await svc.fetchCart());
        } catch {
            // keep the old bag on screen if the network blips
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
        setAccountLoaded(false);
        setAccountBag([]);
        setWishlist([]);
        setAppliedCoupon(null);
    }, []);

    // On app start, try to sign back in with the saved refresh cookie.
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

    // ---- Bag ----
    // Before signing in, the bag is kept on the phone. Signing in moves it
    // into the account.
    useEffect(() => { writeNote('bag', guestBag); }, [guestBag]);

    const moving = useRef(false);
    useEffect(() => {
        if (!user) return;
        (async () => {
            const waiting = readNote('bag', []);
            if (waiting.length && !moving.current) {
                moving.current = true;
                setGuestBag([]);
                for (const item of waiting) {
                    try {
                        await svc.addCartItem(item);
                    } catch {
                        // sold out or removed since: leave it out
                    }
                }
                moving.current = false;
            }
            await Promise.all([loadCart(), loadWishlist()]);
            setAccountLoaded(true);
        })();
    }, [user, loadCart, loadWishlist]);

    const cartItems = useMemo(() => {
        if (user) return accountBag;
        return guestBag
            .map((item) => ({ ...item, id: guestId(item.productId, item.size), product: products.find((p) => p.id === item.productId) }))
            .filter((item) => item.product);
    }, [user, accountBag, guestBag, products]);

    const bagReady = authReady && (user ? accountLoaded : status !== 'loading');
    const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const cartAmount = cartItems.reduce((sum, item) => sum + Number(item.product?.price || 0) * item.quantity, 0);

    // Returns true once the item really is in the bag.
    const addToCart = async (product, size, quantity = 1) => {
        const inBag = cartItems.find((i) => i.productId === product.id && i.size === size)?.quantity || 0;
        if (typeof product.stock === 'number' && inBag + quantity > product.stock) {
            showToast(product.stock === 0 ? 'This one is sold out' : `Only ${product.stock} left${inBag ? `, and ${inBag} already in your bag` : ''}`, 'error');
            return false;
        }
        if (!user) {
            setGuestBag((bag) => (inBag
                ? bag.map((i) => (i.productId === product.id && i.size === size ? { ...i, quantity: i.quantity + quantity } : i))
                : [...bag, { productId: product.id, size, quantity }]));
            return true;
        }
        try {
            await svc.addCartItem({ productId: product.id, size, quantity });
            await loadCart();
            return true;
        } catch (error) {
            showToast(errorMessage(error, "That didn't go into your bag. Please try again."), 'error');
            return false;
        }
    };

    const updateQuantity = async (item, quantity) => {
        if (quantity > item.quantity && quantity > (item.product?.stock ?? Infinity)) {
            showToast(`Only ${item.product.stock} left in stock`, 'error');
            return;
        }
        const change = (bag, same) => bag.map((i) => (same(i) ? { ...i, quantity } : i)).filter((i) => i.quantity > 0);
        if (!user) {
            setGuestBag((bag) => change(bag, (i) => guestId(i.productId, i.size) === item.id));
            return;
        }
        // Show the change at once, then let the server confirm it.
        const before = accountBag;
        setAccountBag((bag) => change(bag, (i) => i.id === item.id));
        try {
            if (quantity <= 0) await svc.removeCartItem(item.id);
            else await svc.updateCartItem(item.id, quantity);
        } catch (error) {
            setAccountBag(before);
            showToast(errorMessage(error, "Your bag didn't update. Please try again."), 'error');
        }
    };

    // ---- Coupon ----
    const applyCoupon = async (code) => {
        try {
            const result = await svc.validateCoupon(code, cartAmount);
            setAppliedCoupon(result);
            showToast(`${result.code} applied. You save ${money(result.discountAmount)}`, 'success');
        } catch (error) {
            setAppliedCoupon(null);
            showToast(errorMessage(error, "That code didn't work"), 'error');
        }
    };
    const removeCoupon = useCallback(() => setAppliedCoupon(null), []);

    // The coupon was worked out for the old total, so check it again when the
    // bag changes.
    const couponCode = appliedCoupon?.code;
    useEffect(() => {
        if (!couponCode) return undefined;
        const timer = setTimeout(() => {
            if (!cartAmount) { setAppliedCoupon(null); return; }
            svc.validateCoupon(couponCode, cartAmount).then(setAppliedCoupon).catch((error) => {
                if (!error.response) return;
                setAppliedCoupon(null);
                showToast(`${couponCode} no longer applies to this bag`);
            });
        }, 500);
        return () => clearTimeout(timer);
    }, [couponCode, cartAmount, showToast]);

    // ---- Saved items ----
    const isWishlisted = (productId) => wishlist.some((item) => item.productId === productId);

    const toggleWishlist = async (product) => {
        if (!user) {
            showToast('Sign in to save items. Tap here', 'info', '/login');
            return;
        }
        const saved = isWishlisted(product.id);
        const before = wishlist;
        setWishlist((list) => (saved
            ? list.filter((i) => i.productId !== product.id)
            : [{ id: `new:${product.id}`, productId: product.id, product }, ...list]));
        try {
            if (saved) await svc.removeFromWishlist(product.id);
            else await svc.addToWishlist(product.id);
        } catch (error) {
            setWishlist(before);
            showToast(errorMessage(error, "That didn't save. Please try again."), 'error');
        }
    };

    const value = {
        products, banners, collections, settings, categories, status, loadError, loadCatalog,
        returnDays: settings?.returnWindowDays || 7,
        user, setUser, authReady, login, register, logout,
        cartItems, bagReady, cartCount, cartAmount, loadCart, addToCart, updateQuantity,
        appliedCoupon, applyCoupon, removeCoupon,
        deliveryMethod, setDeliveryMethod,
        wishlist, isWishlisted, toggleWishlist, loadWishlist,
        showToast,
    };

    return (
        <ShopContext.Provider value={value}>
            {children}
            {toast && <Toast toast={toast} opacity={toastOpacity} onDone={() => setToast(null)} />}
        </ShopContext.Provider>
    );
}

function Toast({ toast, opacity, onDone }) {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const open = () => { onDone(); router.push(toast.link); };
    return (
        <Animated.View pointerEvents={toast.link ? 'box-none' : 'none'} style={[styles.toast, { opacity, bottom: insets.bottom + 78 }]}>
            <Pressable disabled={!toast.link} onPress={open} accessibilityRole="alert" style={[styles.toastBox, toast.type === 'error' && { backgroundColor: colors.madderDark }]}>
                <T w="medium" color={colors.white} style={{ textAlign: 'center' }}>{toast.message}</T>
            </Pressable>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    toast: { position: 'absolute', left: 16, right: 16 },
    toastBox: { paddingVertical: 13, paddingHorizontal: 16, borderRadius: radius.button, backgroundColor: colors.ink },
});
