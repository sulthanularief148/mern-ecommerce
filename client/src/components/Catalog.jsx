import { useShop } from '../context/ShopContext';
import { GridSkeleton, SlowNote } from './Skeletons';
import { ErrorState } from './ui';

// Wraps any screen that needs products: shows placeholders while they load
// and a retry button if they can't be loaded.
const Catalog = ({ children, skeleton }) => {
    const { status, loadError, loadCatalog } = useShop();
    if (status === 'error') return <ErrorState message={loadError} onRetry={loadCatalog} />;
    if (status === 'loading') return <div aria-busy="true"><SlowNote />{skeleton || <GridSkeleton />}</div>;
    return children;
};

export default Catalog;
