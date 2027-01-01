import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../../context/ShopContext';
import { estimateTotals, money } from '../../lib/checkout';
import { colors, radius } from '../../lib/theme';
import CouponBox from '../../components/CouponBox';
import Thumb from '../../components/Thumb';
import { Button, EmptyState, LinkText, Loading, Price, Quantity, T, Totals } from '../../components/ui';

// Bag screen: change quantities, save for later, use a coupon, see the total.
export default function BagScreen() {
    const router = useRouter();
    const { user, cartItems, bagReady, cartAmount, cartCount, updateQuantity, appliedCoupon, settings, deliveryMethod, isWishlisted, toggleWishlist } = useShop();
    const [barHeight, setBarHeight] = useState(0);

    if (!bagReady) return <Loading rows={3} />;
    if (!cartItems.length) return <EmptyState title="Your bag is empty" message="Find something you like and it will wait for you here." actionTitle="Start shopping" onAction={() => router.push('/shop')} />;

    const totals = estimateTotals({ subtotal: cartAmount, discountAmount: appliedCoupon?.discountAmount || 0, deliveryMethod, settings });
    const missing = totals.freeShippingThreshold - (totals.subtotal - totals.discountAmount);
    const soldOut = cartItems.some((i) => typeof i.product?.stock === 'number' && i.product.stock < i.quantity);

    const saveForLater = async (item) => {
        // Signed out, this only says to sign in first.
        if (!isWishlisted(item.productId)) await toggleWishlist(item.product);
        if (user) updateQuantity(item, 0);
    };

    return (
        <View style={{ flex: 1, backgroundColor: colors.white }}>
            <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: barHeight + 24 }} keyboardShouldPersistTaps="handled">
                <View style={styles.delivery}>
                    <T w="medium">{missing > 0 ? `Add ${money(missing)} more for free delivery` : 'Your delivery is free'}</T>
                    <View style={styles.track}><View style={[styles.fill, { width: `${Math.min(100, Math.max(4, (1 - missing / totals.freeShippingThreshold) * 100))}%` }]} /></View>
                </View>
                {cartItems.map((item) => {
                    const left = item.product?.stock;
                    return (
                        <View key={item.id} style={styles.item}>
                            <Pressable onPress={() => router.push(`/product/${item.productId}`)}><Thumb src={item.product?.images?.[0]} width={98} /></Pressable>
                            <View style={{ flex: 1 }}>
                                <View style={{ flexDirection: 'row', gap: 10 }}>
                                    <T style={{ flex: 1 }} numberOfLines={2}>{item.product?.name}</T>
                                    <Pressable onPress={() => updateQuantity(item, 0)} hitSlop={10} accessibilityLabel="Remove"><Ionicons name="trash-outline" size={20} color={colors.muted} /></Pressable>
                                </View>
                                <T size={15} color={colors.muted}>Size {item.size}</T>
                                <Price product={item.product} />
                                {typeof left === 'number' && left < item.quantity && <T w="medium" size={14} color={colors.madderDark}>{left === 0 ? 'Sold out. Please remove it' : `Only ${left} left`}</T>}
                                <View style={styles.actions}>
                                    <Quantity value={item.quantity} onChange={(n) => updateQuantity(item, n)} max={Math.max(left ?? 99, 1)} />
                                    <LinkText title="Save for later" onPress={() => saveForLater(item)} />
                                </View>
                            </View>
                        </View>
                    );
                })}
                <View style={{ marginVertical: 18 }}><CouponBox /></View>
                <Totals totals={totals} coupon={appliedCoupon?.code} />
            </ScrollView>
            <View style={styles.bar} onLayout={(e) => setBarHeight(e.nativeEvent.layout.height)}>
                <View><T w="bold" size={19}>{money(totals.total)}</T><T size={14} color={colors.muted}>{cartCount} {cartCount === 1 ? 'item' : 'items'}</T></View>
                <Button title={user ? 'Checkout' : 'Sign in to check out'} disabled={soldOut} onPress={() => router.push(user ? '/checkout' : '/login')} style={{ flex: 1 }} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    delivery: { backgroundColor: colors.turmericSoft, padding: 14, borderRadius: radius.photo, marginBottom: 4 },
    track: { height: 7, borderRadius: 4, backgroundColor: '#F3E3BC', marginTop: 10, overflow: 'hidden' },
    fill: { height: 7, borderRadius: 4, backgroundColor: colors.turmeric },
    item: { flexDirection: 'row', gap: 14, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.line },
    actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
    bar: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: colors.white, padding: 12, paddingHorizontal: 16, borderTopWidth: 1, borderTopColor: colors.line },
});
