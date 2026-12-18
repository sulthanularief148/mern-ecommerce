import { useEffect } from 'react';
import { ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useShop } from '../../context/ShopContext';
import ProductGrid from '../../components/ProductGrid';
import { EmptyState } from '../../components/ui';
import { colors } from '../../lib/theme';

export default function WishlistScreen() {
    const router = useRouter();
    const { user, wishlist, loadWishlist } = useShop();

    useEffect(() => {
        if (user) loadWishlist();
    }, [user, loadWishlist]);

    if (!user) {
        return <EmptyState icon="heart-outline" title="Save what you love" message="Log in to keep a wishlist." actionTitle="Log in" onAction={() => router.push('/login')} />;
    }
    const products = wishlist.map((item) => item.product).filter(Boolean);
    if (products.length === 0) {
        return <EmptyState icon="heart-outline" title="Your wishlist is empty" message="Tap the heart on any product to save it here." actionTitle="Browse products" onAction={() => router.push('/shop')} />;
    }
    return (
        <ScrollView style={{ backgroundColor: colors.paper }} contentContainerStyle={{ paddingTop: 16 }}>
            <ProductGrid products={products.map((p) => ({ ...p, price: Number(p.price), compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null }))} />
        </ScrollView>
    );
}
