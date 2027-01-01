import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { fetchMyOrders } from '../../lib/services';
import { useLoad } from '../../lib/useLoad';
import { useShop } from '../../context/ShopContext';
import { money, shortDate, statusLabel } from '../../lib/checkout';
import { colors } from '../../lib/theme';
import Thumb from '../../components/Thumb';
import { EmptyState, ErrorState, Loading, T, Tag } from '../../components/ui';

export const statusTone = (status) => ({ DELIVERED: 'good', CANCELLED: 'bad' }[status] || 'plain');

export default function OrdersScreen() {
    const router = useRouter();
    const { user, authReady } = useShop();
    const { data: orders, error, reload } = useLoad(fetchMyOrders, Boolean(user));

    if (authReady && !user) return <EmptyState icon="cube-outline" title="Sign in to see your orders" actionTitle="Sign in" onAction={() => router.push('/login')} />;
    if (error && !orders) return <ErrorState message={error} onRetry={reload} />;
    if (!orders) return <Loading />;
    if (!orders.length) return <EmptyState icon="cube-outline" title="No orders yet" message="When you buy something, you can follow it here." actionTitle="Start shopping" onAction={() => router.replace('/shop')} />;

    return (
        <ScrollView style={{ backgroundColor: colors.white }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }} refreshControl={<RefreshControl refreshing={false} onRefresh={reload} colors={[colors.indigo]} />}>
            {orders.map((order) => {
                const pieces = order.items.reduce((n, i) => n + i.quantity, 0);
                return (
                    <Pressable key={order.id} onPress={() => router.push(`/orders/${order.id}`)} style={({ pressed }) => [styles.order, pressed && { opacity: 0.6 }]}>
                        <View style={styles.head}><Tag title={statusLabel(order.status)} tone={statusTone(order.status)} /><T size={15} color={colors.muted}>{shortDate(order.createdAt)}</T></View>
                        <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
                            <View style={{ flexDirection: 'row', gap: 4 }}>{order.items.slice(0, 2).map((i) => <Thumb key={i.id} src={i.product?.images?.[0]} width={58} />)}</View>
                            <View style={{ flex: 1 }}><T w="medium" numberOfLines={2}>{order.items[0]?.name}{order.items.length > 1 ? ` and ${order.items.length - 1} more` : ''}</T><T size={15} color={colors.muted}>{money(order.amount)} for {pieces} {pieces === 1 ? 'item' : 'items'}</T></View>
                        </View>
                    </Pressable>
                );
            })}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    order: { paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: colors.line, gap: 12 },
    head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
