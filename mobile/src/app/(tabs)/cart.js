import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../../context/ShopContext';
import { Button, Card, EmptyState, Input, Row } from '../../components/ui';
import { estimateTotals, money } from '../../lib/checkout';
import { colors, radius } from '../../lib/theme';

// Cart screen: change quantities, apply a coupon, see the totals.
export default function CartScreen() {
    const router = useRouter();
    const { user, cartItems, cartAmount, updateQuantity, appliedCoupon, applyCoupon, removeCoupon, settings, deliveryMethod } = useShop();
    const [code, setCode] = useState('');
    const [applying, setApplying] = useState(false);

    if (!user) {
        return <EmptyState icon="bag-outline" title="Your cart lives in your account" message="Log in to add items and check out." actionTitle="Log in" onAction={() => router.push('/login')} />;
    }
    if (cartItems.length === 0) {
        return <EmptyState icon="bag-outline" title="Your cart is empty" message="Find something you like in the shop." actionTitle="Start shopping" onAction={() => router.push('/shop')} />;
    }

    const totals = estimateTotals({ subtotal: cartAmount, discountAmount: appliedCoupon?.discountAmount || 0, deliveryMethod, settings });

    const onApply = async () => {
        if (!code.trim()) return;
        setApplying(true);
        await applyCoupon(code.trim());
        setApplying(false);
    };

    return (
        <ScrollView style={{ backgroundColor: colors.paper }} contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
            {cartItems.map((item) => (
                <View key={item.id} style={styles.item}>
                    <Pressable onPress={() => router.push(`/product/${item.productId}`)}>
                        <Image source={item.product?.images?.[0]} style={styles.image} contentFit="cover" />
                    </Pressable>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={styles.name} numberOfLines={2}>{item.product?.name}</Text>
                        <Text style={styles.meta}>Size: {item.size}</Text>
                        <Text style={styles.price}>{money(Number(item.product?.price || 0) * item.quantity)}</Text>
                        <View style={styles.qtyRow}>
                            <Pressable style={styles.qtyBtn} onPress={() => updateQuantity(item.id, item.quantity - 1)}>
                                <Ionicons name="remove" size={16} color={colors.ink} />
                            </Pressable>
                            <Text style={styles.qty}>{item.quantity}</Text>
                            <Pressable style={styles.qtyBtn} onPress={() => updateQuantity(item.id, item.quantity + 1)}>
                                <Ionicons name="add" size={16} color={colors.ink} />
                            </Pressable>
                            <Pressable style={{ marginLeft: 'auto' }} onPress={() => updateQuantity(item.id, 0)} hitSlop={8}>
                                <Ionicons name="trash-outline" size={20} color={colors.danger} />
                            </Pressable>
                        </View>
                    </View>
                </View>
            ))}

            <Card style={{ marginTop: 8 }}>
                {appliedCoupon ? (
                    <View style={styles.couponOn}>
                        <Ionicons name="pricetag" size={16} color={colors.success} />
                        <Text style={{ flex: 1, marginLeft: 8, color: colors.ink }}>
                            {appliedCoupon.code} applied, you save {money(appliedCoupon.discountAmount)}
                        </Text>
                        <Pressable onPress={removeCoupon}><Text style={{ color: colors.danger }}>Remove</Text></Pressable>
                    </View>
                ) : (
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                        <Input placeholder="Coupon code" value={code} onChangeText={setCode} autoCapitalize="characters" style={{ flex: 1, marginBottom: 0 }} />
                        <Button title="Apply" onPress={onApply} loading={applying} style={{ marginLeft: 8, height: 48 }} />
                    </View>
                )}
            </Card>

            <Card style={{ marginTop: 12 }}>
                <Row label="Subtotal" value={money(totals.subtotal)} />
                {totals.discountAmount > 0 && <Row label="Coupon" value={`- ${money(totals.discountAmount)}`} />}
                <Row label={`Tax (${Math.round(totals.taxRate * 100)}%)`} value={money(totals.taxAmount)} />
                <Row label="Shipping" value={totals.shippingFee === 0 ? 'Free' : money(totals.shippingFee)} />
                {totals.shippingFee > 0 && cartAmount < totals.freeShippingThreshold && (
                    <Text style={styles.hint}>Add {money(totals.freeShippingThreshold - cartAmount)} more for free standard shipping.</Text>
                )}
                <View style={styles.divider} />
                <Row label="Estimated total" value={money(totals.total)} bold />
            </Card>

            <Button title="Proceed to checkout" icon="lock-closed" onPress={() => router.push('/checkout')} style={{ marginTop: 16, marginBottom: 24 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    item: { flexDirection: 'row', backgroundColor: colors.white, borderRadius: radius.lg, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: colors.border },
    image: { width: 86, height: 106, borderRadius: radius.sm, backgroundColor: colors.faint },
    name: { fontSize: 14, color: colors.ink, fontWeight: '500' },
    meta: { fontSize: 12, color: colors.muted, marginTop: 4 },
    price: { fontSize: 15, fontWeight: '700', color: colors.ink, marginTop: 4 },
    qtyRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
    qtyBtn: { width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
    qty: { marginHorizontal: 14, fontSize: 15, fontWeight: '600', color: colors.ink },
    couponOn: { flexDirection: 'row', alignItems: 'center' },
    divider: { height: 1, backgroundColor: colors.border, marginVertical: 8 },
    hint: { fontSize: 12, color: colors.accentDark, marginBottom: 4 },
});
