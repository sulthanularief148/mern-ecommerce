import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { handleAxiosError } from '../../utils/handleAxiosError';
import { setAccessToken, setAuthChangeListener, refreshAccessToken } from '../lib/apiClient';
import { readGuestBag, writeGuestBag } from '../lib/guestBag';
import { readCatalog, writeCatalog } from '../lib/catalogCache';
import { trackEvent } from '../lib/analytics';
import { CATEGORY_ORDER, STORE } from '../constant/store';
import { money } from '../constant/checkout';
import * as authApi from '../services/authApi';
import * as storefrontApi from '../services/storefrontApi';
import * as cartApi from '../services/cartApi';
import * as wishlistApi from '../services/wishlistApi';
import * as couponApi from '../services/couponApi';

export const ShopContext = createContext(null);

// Everything screens share: the catalogue, who is signed in, the bag, saved
// items and the coupon. Read it with useShop().
 
export const useShop = () => useContext(ShopContext);

const guestId = (productId, size) => `guest:${productId}:${size}`;

export default function ShopContextProvider({ children }) {
    const navigate = useNavigate();

    // ---- Catalogue ----
    const [catalog, setCatalog] = useState(() => readCatalog() || { products: [], banners: [], collections: [], settings: null });
    // 'loading' | 'ready' | 'error'. A remembered catalogue counts as ready.
    const [status, setStatus] = useState(() => (catalog.products.length ? 'ready' : 'loading'));
    const [loadError, setLoadError] = useState('');

    const loadCatalog = useCallback(async () => {
        setLoadError('');
        setStatus((s) => (s === 'error' ? 'loading' : s));
        try {
            const data = await storefrontApi.fetchStorefront();
            setCatalog(data);
            writeCatalog(data);
            setStatus('ready');
        } catch (error) {
            setLoadError(handleAxiosError(error, "The products didn't load."));
            // Keep showing what we have; only an empty screen becomes an error.
            setStatus((s) => (s === 'ready' ? s : 'error'));
        }
    }, []);

    useEffect(() => { loadCatalog(); }, [loadCatalog]);

    const { products, banners, collections, settings } = catalog;

    const categories = useMemo(() => {
        const found = [...new Set(products.map((p) => p.category).filter(Boolean))];
        const rank = (c) => (CATEGORY_ORDER.includes(c) ? CATEGORY_ORDER.indexOf(c) : CATEGORY_ORDER.length);
        return found.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
    }, [products]);

    const store = useMemo(() => ({
        name: settings?.storeName || STORE.name,
        phone: settings?.supportPhone || STORE.phone,
        email: settings?.supportEmail || STORE.email,
        address: settings?.address || STORE.address,
        returnDays: settings?.returnWindowDays || STORE.returnDays,
    }), [settings]);

    // ---- Account ----
    const [user, setUser] = useState(null);
    const [authReady, setAuthReady] = useState(false);
    const [accountBag, setAccountBag] = useState([]);
    const [accountLoaded, setAccountLoaded] = useState(false);
    const [guestBag, setGuestBag] = useState(readGuestBag);
    const [wishlist, setWishlist] = useState([]);
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [couponLoading, setCouponLoading] = useState(false);
    const [deliveryMethod, setDeliveryMethod] = useState('STANDARD');

    const clearSession = useCallback(() => {
        setUser(null);
        setAccountLoaded(false);
        setAccountBag([]);
        setWishlist([]);
        setAppliedCoupon(null);
    }, []);

    const loadCart = useCallback(async () => {
        try {
            setAccountBag(await cartApi.fetchCart());
        } catch {
            // Keep the last known bag on screen; the next change loads it again.
        }
    }, []);

    const loadWishlist = useCallback(async () => {
        try {
            setWishlist(await wishlistApi.fetchWishlist());
        } catch {
            // Same as above.
        }
    }, []);

    // On load, swap the long-lived cookie for a fresh login without asking
    // for the password again.
    useEffect(() => {
        setAuthChangeListener((token) => { if (!token) clearSession(); });
        (async () => {
            try {
                if (await refreshAccessToken()) setUser(await authApi.fetchMe());
            } catch {
                setAccessToken(null);
            } finally {
                setAuthReady(true);
            }
        })();
    }, [clearSession]);

    // ---- Bag ----
    useEffect(() => { writeGuestBag(guestBag); }, [guestBag]);

    // Signing in moves the guest bag into the account.
    const moving = useRef(false);
    useEffect(() => {
        if (!user) return;
        (async () => {
            const waiting = readGuestBag();
            if (waiting.length && !moving.current) {
                moving.current = true;
                setGuestBag([]);
                for (const item of waiting) {
                    try {
                        await cartApi.addCartItem(item);
                    } catch {
                        // Sold out or removed since: leave it out.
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

    // False while we still find out who this is and what they have in the bag.
    const bagReady = authReady && (user ? accountLoaded : status !== 'loading');
    const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const cartAmount = cartItems.reduce((sum, item) => sum + Number(item.product?.price || 0) * item.quantity, 0);

    // Resolves to true once the item really is in the bag.
    const addToCart = async (product, size, quantity = 1) => {
        const inBag = cartItems.find((i) => i.productId === product.id && i.size === size)?.quantity || 0;
        if (typeof product.stock === 'number' && inBag + quantity > product.stock) {
            toast.error(product.stock === 0 ? 'This one is out of stock' : `Only ${product.stock} left${inBag ? `, and ${inBag} already in your bag` : ''}`);
            return false;
        }
        if (!user) {
            setGuestBag((bag) => {
                const same = bag.find((i) => i.productId === product.id && i.size === size);
                return same
                    ? bag.map((i) => (i === same ? { ...i, quantity: i.quantity + quantity } : i))
                    : [...bag, { productId: product.id, size, quantity }];
            });
        } else {
            try {
                await cartApi.addCartItem({ productId: product.id, size, quantity });
                await loadCart();
            } catch (error) {
                toast.error(handleAxiosError(error, "That didn't go into your bag. Please try again."));
                return false;
            }
        }
        trackEvent('add_to_cart', { item_id: product.id, value: product.price, currency: 'INR' });
        return true;
    };

    const updateQuantity = async (item, quantity) => {
        if (quantity > item.quantity && quantity > (item.product?.stock ?? Infinity)) {
            toast.error(`Only ${item.product.stock} left in stock`);
            return;
        }
        if (!user) {
            setGuestBag((bag) => bag
                .map((i) => (guestId(i.productId, i.size) === item.id ? { ...i, quantity } : i))
                .filter((i) => i.quantity > 0));
            return;
        }
        // Show the change at once, then let the server confirm it.
        const before = accountBag;
        setAccountBag((bag) => bag.map((i) => (i.id === item.id ? { ...i, quantity } : i)).filter((i) => i.quantity > 0));
        try {
            if (quantity <= 0) await cartApi.removeCartItem(item.id);
            else await cartApi.updateCartItem(item.id, quantity);
        } catch (error) {
            setAccountBag(before);
            toast.error(handleAxiosError(error, "Your bag didn't update. Please try again."));
        }
    };

    // ---- Coupon ----
    const applyCoupon = async (code) => {
        setCouponLoading(true);
        try {
            const result = await couponApi.validateCoupon(code, cartAmount);
            setAppliedCoupon(result);
            toast.success(`${result.code} applied. You save ${money(result.discountAmount)}`);
            return true;
        } catch (error) {
            setAppliedCoupon(null);
            toast.error(handleAxiosError(error, "That code didn't work"));
            return false;
        } finally {
            setCouponLoading(false);
        }
    };
    const removeCoupon = useCallback(() => setAppliedCoupon(null), []);

    // A coupon was worked out for the old total, so check it again when the
    // bag changes. It drops away if the new total no longer qualifies.
    const couponCode = appliedCoupon?.code;
    useEffect(() => {
        if (!couponCode) return undefined;
        if (!cartAmount) { setAppliedCoupon(null); return undefined; }
        const timer = setTimeout(() => {
            couponApi.validateCoupon(couponCode, cartAmount).then(setAppliedCoupon).catch((error) => {
                if (!error.response) return;
                setAppliedCoupon(null);
                toast.info(`${couponCode} no longer applies to this bag`);
            });
        }, 500);
        return () => clearTimeout(timer);
    }, [couponCode, cartAmount]);

    // ---- Saved items ----
    const isWishlisted = (productId) => wishlist.some((item) => item.productId === productId);

    const toggleWishlist = async (product) => {
        if (!user) {
            toast.info('Sign in to save items');
            navigate(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
            return;
        }
        const saved = isWishlisted(product.id);
        const before = wishlist;
        setWishlist((list) => (saved
            ? list.filter((i) => i.productId !== product.id)
            : [{ id: `new:${product.id}`, productId: product.id, product }, ...list]));
        try {
            if (saved) await wishlistApi.removeFromWishlist(product.id);
            else await wishlistApi.addToWishlist(product.id);
        } catch (error) {
            setWishlist(before);
            toast.error(handleAxiosError(error, "That didn't save. Please try again."));
        }
    };

    const logout = async () => {
        try {
            await authApi.logout();
        } catch {
            // Even if the server can't be reached, forget the login here.
        }
        clearSession();
        navigate('/');
    };

    const value = {
        products, banners, collections, settings, categories, store,
        status, loadError, loadCatalog,
        user, setUser, authReady, logout,
        cartItems, bagReady, cartCount, cartAmount, loadCart, addToCart, updateQuantity,
        appliedCoupon, couponLoading, applyCoupon, removeCoupon,
        deliveryMethod, setDeliveryMethod,
        wishlist, loadWishlist, isWishlisted, toggleWishlist,
    };

    return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}
