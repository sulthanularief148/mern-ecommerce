import { useShop } from '../context/ShopContext';
import { usePageTitle } from '../context/PageTitle';
import { ProductGrid } from '../components/ProductCard';
import { GridSkeleton } from '../components/Skeletons';
import { Button, Empty } from '../components/ui';

const Wishlist = () => {
    usePageTitle('Saved');
    const { user, authReady, wishlist, products } = useShop();
    if (!authReady) return <div className="page pt-5"><GridSkeleton count={4} /></div>;
    if (!user) return <Empty icon="heart" title="Keep the things you like" action={<Button to="/login?next=/wishlist">Sign in</Button>}>Sign in and tap the heart on anything you want to come back to.</Empty>;
    // Use the live product where we have it, so price and stock are current.
    const items = wishlist.map((w) => products.find((p) => p.id === w.productId) || w.product).filter((p) => p && !p.archived);
    return (
        <div className="page pt-5 md:pt-10">
            <h2 className="display mb-6 hidden text-4xl md:block">Saved items</h2>
            {items.length ? <ProductGrid products={items} /> : <Empty icon="heart" title="Nothing saved yet" action={<Button to="/shop">Look around</Button>}>Tap the heart on anything you like and it will be here.</Empty>}
        </div>
    );
};

export default Wishlist;
