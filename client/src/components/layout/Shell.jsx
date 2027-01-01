import { Suspense, useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { initAnalytics, trackPageView } from '../../lib/analytics';
import { useShop } from '../../context/ShopContext';
import { AddSheetProvider } from '../AddSheet';
import { PageSkeleton } from '../Skeletons';
import ErrorBoundary from '../ErrorBoundary';
import TopBar from './TopBar';
import TabBar from './TabBar';
import Footer from './Footer';

// Pages with their own bar at the bottom of a phone, in place of the tabs.
const OWN_BOTTOM_BAR = [/^\/product\//, /^\/checkout/];

const Shell = ({ children }) => {
    const { pathname, search } = useLocation();
    const move = useNavigationType();
    const { settings } = useShop();
    const showTabs = !OWN_BOTTOM_BAR.some((path) => path.test(pathname));

    useEffect(() => { initAnalytics(); }, []);
    useEffect(() => { trackPageView(pathname); }, [pathname]);
    // A new page starts at the top. Going back keeps your place in the list.
    useEffect(() => {
        if (move !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' });
    }, [pathname, move]);

    return (
        <AddSheetProvider>
            <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:p-3">Skip to content</a>
            {/* global __DEMO__ */}
            {__DEMO__ && pathname === '/' && <p className="bg-turmeric-400 px-4 py-1.5 text-center text-sm font-medium">Preview with sample clothes. Nothing you order here is real.</p>}
            {settings?.announcement && pathname === '/' && !search && (
                <p className="bg-indigo-600 px-4 py-2 text-center text-[15px] font-medium text-white">{settings.announcement}</p>
            )}
            <TopBar />
            <main id="main" className={`min-h-[70vh] ${showTabs ? 'pb-24' : 'pb-28'} md:pb-20`}>
                <ErrorBoundary key={pathname}><Suspense fallback={<PageSkeleton />}>{children}</Suspense></ErrorBoundary>
            </main>
            <Footer />
            {showTabs && <TabBar />}
        </AddSheetProvider>
    );
};

export default Shell;
