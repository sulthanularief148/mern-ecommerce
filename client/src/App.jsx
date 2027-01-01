import { lazy } from 'react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { PageTitleProvider } from './context/PageTitle';
import Shell from './components/layout/Shell';
import Home from './pages/Home';

// Each page downloads when it is first opened, so the store starts fast.
const page = (load) => lazy(load);
const Shop = page(() => import('./pages/Shop'));
const Search = page(() => import('./pages/Search'));
const Product = page(() => import('./pages/Product'));
const Bag = page(() => import('./pages/Bag'));
const Checkout = page(() => import('./pages/Checkout'));
const Verify = page(() => import('./pages/Verify'));
const Wishlist = page(() => import('./pages/Wishlist'));
const Login = page(() => import('./pages/Login'));
const ForgotPassword = page(() => import('./pages/ForgotPassword'));
const ResetPassword = page(() => import('./pages/ResetPassword'));
const Account = page(() => import('./pages/Account'));
const Details = page(() => import('./pages/Details'));
const Addresses = page(() => import('./pages/Addresses'));
const Points = page(() => import('./pages/Points'));
const Orders = page(() => import('./pages/Orders'));
const OrderDetail = page(() => import('./pages/OrderDetail'));
const OrderSuccess = page(() => import('./pages/OrderSuccess'));
const About = page(() => import('./pages/About'));
const Contact = page(() => import('./pages/Contact'));
const FAQ = page(() => import('./pages/FAQ'));
const Policy = page(() => import('./pages/Policy'));
const NotFound = page(() => import('./pages/NotFound'));

const POLICIES = ['/shipping-policy', '/return-policy', '/cancellation-policy', '/privacy-policy', '/terms', '/cookie-policy'];

// Old addresses that are still out there in bookmarks and emails.
const Moved = ({ to }) => <Navigate to={to + useLocation().search} replace />;

// A fresh page for every product, so nothing carries over from the last one.
const ProductPage = () => <Product key={useParams().productId} />;

const App = () => (
    <PageTitleProvider>
        <Shell>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/collection" element={<Moved to="/shop" />} />
                <Route path="/search" element={<Search />} />
                <Route path="/product/:productId" element={<ProductPage />} />
                <Route path="/cart" element={<Bag />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/place-order" element={<Moved to="/checkout" />} />
                <Route path="/verify" element={<Verify />} />
                <Route path="/order/success/:id" element={<OrderSuccess />} />
                <Route path="/wishlist" element={<Wishlist />} />
                <Route path="/login" element={<Login />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/account" element={<Account />} />
                <Route path="/account/details" element={<Details />} />
                <Route path="/account/addresses" element={<Addresses />} />
                <Route path="/account/points" element={<Points />} />
                <Route path="/profile" element={<Moved to="/account" />} />
                <Route path="/orders" element={<Orders />} />
                <Route path="/orders/:id" element={<OrderDetail />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/faq" element={<FAQ />} />
                {POLICIES.map((path) => <Route key={path} path={path} element={<Policy />} />)}
                <Route path="*" element={<NotFound />} />
            </Routes>
        </Shell>
    </PageTitleProvider>
);

export default App;
