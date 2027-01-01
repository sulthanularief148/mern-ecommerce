import { Suspense, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { useAdmin, useCurrentTitle } from '../../context';
import ErrorBoundary from '../ErrorBoundary';
import Icon from '../Icon';
import Logo from '../Logo';
import { PageSkeleton } from '../Skeletons';
import { IconButton } from '../ui';
import { menuFor, STORE_URL } from './menu';

const TABS = [
    { to: '/', icon: 'home', label: 'Home' },
    { to: '/orders', icon: 'box', label: 'Orders' },
    { to: '/products/new', icon: 'plus', label: 'Add', big: true },
    { to: '/products', icon: 'shop', label: 'Products' },
    { to: '/more', icon: 'menu', label: 'More' },
];

const Sidebar = () => {
    const { user, logout } = useAdmin();
    return (
        <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col bg-ink text-white lg:flex">
            <Link to="/" className="px-5 pb-4 pt-6"><Logo onDark /></Link>
            <nav aria-label="Main" className="min-h-0 flex-1 space-y-5 overflow-y-auto [scrollbar-color:#4B4F7A_transparent] [scrollbar-width:thin] px-3 pb-4">
                <SideLink to="/" end icon="home" label="Home" />
                {menuFor(user).map((group) => (
                    <div key={group.title}><p className="mb-1 px-3 text-sm text-white/55">{group.title}</p>{group.items.map((i) => <SideLink key={i.to} {...i} />)}</div>
                ))}
            </nav>
            <div className="border-t border-white/15 p-3">
                <a href={STORE_URL} target="_blank" rel="noreferrer" className="flex min-h-10 items-center gap-3 rounded-lg px-3 text-white/80 hover:bg-white/10"><Icon name="open" className="h-5 w-5" /> Open the store</a>
                <button type="button" onClick={logout} className="flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-white/80 hover:bg-white/10"><Icon name="logout" className="h-5 w-5" /> <span className="truncate">Sign out {user.name.split(' ')[0]}</span></button>
            </div>
        </aside>
    );
};

const SideLink = ({ to, icon, label, end }) => (
    <NavLink to={to} end={end} className={({ isActive }) => `flex min-h-10 items-center gap-3 rounded-lg px-3 font-medium ${isActive ? 'bg-white text-ink' : 'text-white/80 hover:bg-white/10'}`}><Icon name={icon} className="h-5 w-5" />{label}</NavLink>
);

const TopBar = () => {
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const title = useCurrentTitle();
    const isTab = TABS.some((t) => t.to === pathname && !t.big);
    const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'));
    return (
        <header className="safe-t sticky top-0 z-30 bg-ink text-white lg:hidden">
            <div className="flex h-14 items-center gap-1 px-2">
                {pathname === '/' ? <span className="pl-2"><Logo onDark /></span> : (
                    <>{!isTab && <IconButton icon="back" label="Back" onClick={goBack} className="!text-white hover:!bg-white/10" />}<h1 className={`min-w-0 flex-1 truncate ${isTab ? 'display pl-2 text-2xl' : 'text-lg font-semibold'}`}>{title}</h1></>
                )}
                {pathname === '/' && <a href={STORE_URL} target="_blank" rel="noreferrer" aria-label="Open the store" className="ml-auto grid h-11 w-11 place-items-center rounded-full"><Icon name="open" /></a>}
            </div>
        </header>
    );
};

const TabBar = () => {
    const { pathname } = useLocation();
    const isOn = (to) => (to === '/' ? pathname === '/' : to === '/products' ? pathname.startsWith('/products') && pathname !== '/products/new' : to === '/orders' ? pathname.startsWith('/orders') : pathname === to);
    return (
        <nav aria-label="Main" className="safe-b fixed inset-x-0 bottom-0 z-30 bg-white shadow-bar lg:hidden">
            <ul className="mx-auto grid max-w-xl grid-cols-5">
                {TABS.map(({ to, icon, label, big }) => (
                    <li key={to}>
                        <Link to={to} aria-current={isOn(to) ? 'page' : undefined} className={`flex h-[60px] flex-col items-center justify-center gap-0.5 text-[13px] font-medium ${isOn(to) ? 'text-indigo-600' : 'text-muted'}`}>
                            {big ? <span className="-mt-5 grid h-12 w-12 place-items-center rounded-full bg-indigo-600 text-white ring-4 ring-white"><Icon name={icon} /></span> : <Icon name={icon} />}{label}
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
};

const Shell = ({ children }) => {
    const { pathname } = useLocation();
    const move = useNavigationType();
    const title = useCurrentTitle();
    useEffect(() => { if (move !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' }); }, [pathname, move]);
    // The product form brings its own save bar.
    const form = /^\/products\/./.test(pathname);
    return (
        <div className="lg:flex">
            <Sidebar />
            <div className="min-w-0 flex-1">
                <TopBar />
                <main className={`mx-auto max-w-6xl px-4 pt-4 md:px-8 lg:pt-8 ${form ? 'pb-28' : 'pb-24'} lg:pb-16`}>
                    <h1 className="display mb-6 hidden text-3xl lg:block">{title}</h1>
                    <ErrorBoundary key={pathname}><Suspense fallback={<PageSkeleton />}>{children}</Suspense></ErrorBoundary>
                </main>
            </div>
            {!form && <TabBar />}
        </div>
    );
};

export default Shell;

// The bar with the page's main button: bottom of the screen on phones, under
// the page on computers.
export const SaveBar = ({ children }) => (
    <div className="safe-b fixed inset-x-0 bottom-0 z-20 bg-white shadow-bar lg:static lg:mt-6 lg:shadow-none"><div className="flex gap-3 px-4 py-2.5 md:px-8 lg:p-0">{children}</div></div>
);

