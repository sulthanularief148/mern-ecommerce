import { useShop } from '../context/ShopContext';
import { getRecentlyViewedIds } from '../lib/recentlyViewed';
import { ProductRail } from './ProductCard';
import { SectionHead } from './ui';

const RecentlyViewed = ({ excludeId }) => {
    const { products } = useShop();
    const items = getRecentlyViewedIds().filter((id) => id !== excludeId).map((id) => products.find((p) => p.id === id)).filter(Boolean);
    if (items.length < 2) return null;
    return (
        <section>
            <SectionHead title="You looked at" />
            <ProductRail products={items} />
        </section>
    );
};

export default RecentlyViewed;
