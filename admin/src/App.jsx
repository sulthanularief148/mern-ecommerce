import { lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import { AdminContext, TitleProvider, useConfirm } from './context';
import { api, refreshAccessToken, setAccessToken, setAuthChangeListener } from './lib/apiClient';
import { LogoMark } from './components/Logo';
import Shell from './components/layout/Shell';
import Login from './pages/Login';
import Home from './pages/Home';

const page = (load) => lazy(load);
const Orders = page(() => import('./pages/Orders'));
const OrderDetail = page(() => import('./pages/OrderDetail'));
const Products = page(() => import('./pages/Products'));
const ProductForm = page(() => import('./pages/ProductForm'));
const Stock = page(() => import('./pages/Stock'));
const Returns = page(() => import('./pages/Returns'));
const Customers = page(() => import('./pages/Customers'));
const CustomerDetail = page(() => import('./pages/CustomerDetail'));
const Questions = page(() => import('./pages/Questions'));
const Reviews = page(() => import('./pages/Reviews'));
const Discounts = page(() => import('./pages/Discounts'));
const Coupons = page(() => import('./pages/Coupons'));
const Banners = page(() => import('./pages/Banners'));
const Collections = page(() => import('./pages/Collections'));
const Newsletter = page(() => import('./pages/Newsletter'));
const Reports = page(() => import('./pages/Reports'));
const Settings = page(() => import('./pages/Settings'));
const Team = page(() => import('./pages/Team'));
const More = page(() => import('./pages/More'));

// Addresses from before the redesign, so bookmarks keep working.
const MOVED = {
    '/dashboard': '/', '/list': '/products', '/add': '/products/new', '/inventory/*': '/stock',
    '/reports/:tab': '/reports', '/admin-users': '/team',
};
const MovedEdit = () => <Navigate to={`/products/${useParams().id}`} replace />;
const EditProduct = () => <ProductForm key={useParams().id} />;

const isAdmin = (user) => user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';

const App = () => {
    const [user, setUser] = useState(null);
    const [state, setState] = useState('checking'); // checking, offline, ready
    const [confirm, dialog] = useConfirm();

    const check = useCallback(async () => {
        setState('checking');
        try {
            if (await refreshAccessToken()) {
                const me = (await api.get('/api/auth/me')).data.data.user;
                if (isAdmin(me)) setUser(me);
                else setAccessToken(null);
            }
            setState('ready');
        } catch (error) {
            setAccessToken(null);
            // Without an answer we can't know if someone is signed in.
            setState(error.response ? 'ready' : 'offline');
        }
    }, []);

    useEffect(() => {
        setAuthChangeListener((token) => { if (!token) setUser(null); });
        check();
    }, [check]);

    const logout = useCallback(async () => {
        try { await api.post('/api/auth/logout'); } catch { /* signed out here either way */ }
        setAccessToken(null);
        setUser(null);
    }, []);

    const admin = useMemo(() => ({ user, logout, confirm }), [user, logout, confirm]);

    if (state === 'checking') {
        return <div role="status" className="grid min-h-dvh place-items-center bg-ink"><span className="flex animate-pulse flex-col items-center gap-4 text-white"><LogoMark onDark className="h-20 w-24" />Opening the admin panel</span></div>;
    }
    if (!user) return <Login onSignIn={setUser} isAdmin={isAdmin} offline={state === 'offline'} onRetry={check} />;

    return (
        <AdminContext.Provider value={admin}>
            <TitleProvider>
                <Shell>
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/orders" element={<Orders />} />
                        <Route path="/orders/:id" element={<OrderDetail />} />
                        <Route path="/products" element={<Products />} />
                        <Route path="/products/new" element={<ProductForm key="new" />} />
                        <Route path="/products/:id" element={<EditProduct />} />
                        <Route path="/edit/:id" element={<MovedEdit />} />
                        <Route path="/stock" element={<Stock />} />
                        <Route path="/returns" element={<Returns />} />
                        <Route path="/customers" element={<Customers />} />
                        <Route path="/customers/:id" element={<CustomerDetail />} />
                        <Route path="/questions" element={<Questions />} />
                        <Route path="/reviews" element={<Reviews />} />
                        <Route path="/discounts" element={<Discounts />} />
                        <Route path="/coupons" element={<Coupons />} />
                        <Route path="/banners" element={<Banners />} />
                        <Route path="/collections" element={<Collections />} />
                        <Route path="/newsletter" element={<Newsletter />} />
                        <Route path="/reports" element={<Reports />} />
                        <Route path="/settings" element={<Settings />} />
                        {user.role === 'SUPER_ADMIN' && <Route path="/team" element={<Team />} />}
                        <Route path="/more" element={<More />} />
                        {Object.entries(MOVED).map(([from, to]) => <Route key={from} path={from} element={<Navigate to={to} replace />} />)}
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </Shell>
                {dialog}
            </TitleProvider>
        </AdminContext.Provider>
    );
};

export default App;
