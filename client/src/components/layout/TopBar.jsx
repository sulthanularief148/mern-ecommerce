import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useShop } from '../../context/ShopContext';
import { useCurrentTitle } from '../../context/PageTitle';
import Icon from '../Icon';
import Logo from '../Logo';
import { IconButton } from '../ui';

// Pages you reach from the tab bar have no back arrow.
const TAB_ROOTS = ['/', '/shop', '/cart', '/wishlist', '/account'];

const PhoneBar = () => {
    const { pathname, search } = useLocation();
    const navigate = useNavigate();
    const title = useCurrentTitle();
    const { cartCount } = useShop();
    const isHome = pathname === '/';
    const isRoot = TAB_ROOTS.includes(pathname) && !(pathname === '/shop' && search.includes('category='));

    // Opened from a shared link there is nothing to go back to, so go home.
    const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'));

    return (
        <div className="flex h-14 items-center gap-1 px-2 md:hidden">
            {isHome ? (
                <Link to="/" aria-label="Home" className="pl-2"><Logo /></Link>
            ) : (
                <>
                    {!isRoot && <IconButton icon="back" label="Back" onClick={goBack} />}
                    <h1 className={`min-w-0 flex-1 truncate ${isRoot ? 'display pl-2 text-2xl' : 'text-lg font-semibold'}`}>{title}</h1>
                </>
            )}
            <span className="ml-auto flex">
                {pathname !== '/search' && !isHome && <IconButton to="/search" icon="search" label="Search" />}
                {!isRoot && pathname !== '/checkout' && <IconButton to="/cart" icon="bag" label={`Bag, ${cartCount} items`} count={cartCount} />}
            </span>
        </div>
    );
};

const DesktopBar = () => {
    const { user, cartCount, wishlist, categories, products } = useShop();
    const { pathname, search } = useLocation();
    const current = pathname === '/shop' ? new URLSearchParams(search) : null;
    const hasSale = products.some((p) => p.compareAtPrice > p.price);
    const link = (on) => `border-b-2 py-5 text-[17px] font-medium transition-colors hover:text-indigo-600 ${on ? 'border-madder-500 text-indigo-600' : 'border-transparent'}`;
    return (
        <div className="page hidden h-[72px] items-center gap-8 md:flex">
            <Link to="/" aria-label="Webfarm's Wear, home"><Logo /></Link>
            <nav aria-label="Shop" className="flex min-w-0 flex-1 items-center gap-6 overflow-hidden">
                <NavLink to="/shop" className={link(current && !current.get('category') && !current.get('sale'))}>All</NavLink>
                {categories.slice(0, 5).map((category) => (
                    <NavLink key={category} to={`/shop?category=${encodeURIComponent(category)}`} className={link(current?.get('category') === category)}>{category}</NavLink>
                ))}
                {hasSale && <NavLink to="/shop?sale=1" className={`${link(current?.get('sale'))} text-madder-600`}>Sale</NavLink>}
            </nav>
            <Link to="/search" className="hidden h-11 w-56 items-center gap-2.5 rounded-full bg-cloth px-4 text-muted hover:bg-indigo-50 lg:flex">
                <Icon name="search" className="h-5 w-5" /> Search clothes
            </Link>
            <span className="flex">
                <IconButton to="/search" icon="search" label="Search" className="lg:hidden" />
                <IconButton to="/account" icon="user" label={user ? 'Your account' : 'Sign in'} />
                <IconButton to="/wishlist" icon="heart" label="Saved items" count={wishlist.length} />
                <IconButton to="/cart" icon="bag" label={`Bag, ${cartCount} items`} count={cartCount} />
            </span>
        </div>
    );
};

const TopBar = () => (
    <header className="safe-t sticky top-0 z-30 border-b border-line bg-white">
        <PhoneBar />
        <DesktopBar />
    </header>
);

export default TopBar;
