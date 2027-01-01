import { useCallback } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useShop } from '../../context/ShopContext';
import { ProductList } from '../../components/ProductGrid';
import { EmptyState, Loading } from '../../components/ui';

export default function SavedScreen() {
    const router = useRouter();
    const { user, bagReady, wishlist, loadWishlist, products } = useShop();
    useFocusEffect(useCallback(() => { if (user) loadWishlist(); }, [user, loadWishlist]));

    if (!bagReady) return <Loading rows={3} />;
    if (!user) return <EmptyState icon="heart-outline" title="Save what you like" message="Sign in, tap the heart on anything you like, and find it here later." actionTitle="Sign in" onAction={() => router.push('/login')} />;
    // The shop's list has the newest price and stock.
    const saved = wishlist.map((i) => products.find((p) => p.id === i.productId) || i.product).filter(Boolean);
    if (!saved.length) return <EmptyState icon="heart-outline" title="Nothing saved yet" message="Tap the heart on anything you like and it will be here." actionTitle="Look around" onAction={() => router.push('/shop')} />;
    return <ProductList products={saved} style={{ paddingTop: 8 }} />;
}
