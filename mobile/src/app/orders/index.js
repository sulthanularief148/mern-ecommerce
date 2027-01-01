import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useFocusEffect, useRouter } from 'expo-router';
import { fetchMyOrders } from '../../lib/services';
import { errorMessage } from '../../lib/api';
import { useShop } from '../../context/ShopContext';
import OrderTracker from '../../components/OrderTracker';
import { EmptyState, Loading } from '../../components/ui';
import { money, statusLabel } from '../../lib/checkout';
import { colors, radius } from '../../lib/theme';

export default function OrdersScreen() {
    const router = useRouter();
    const { user } = useShop();
    const [orders, setOrders] = useState(null);
    const [error, setError] = useState('');
    const [refreshing, setRefreshing] = useState(false);

    const load = useCallback(async () => {
        try {
            setError('');
            setOrders(await fetchMyOrders());
        } catch (e) {
            setError(errorMessage(e, 'Could not load your orders.'));
            setOrders((o) => o || []);
        }
    }, []);

    useFocusEffect(useCallback(() => { if (user) load(); }, [user, load]));

    if (!user) return <EmptyState icon="receipt-outline" title="Log in to see your orders" actionTitle="Log in" onAction={() => router.push('/login')} />;
    if (!orders) return <Loading />;
    if (error && orders.length === 0) return <EmptyState icon="cloud-offline-outline" title="Couldn't load orders" message={error} actionTitle="Try again" onAction={load} />;
    if (orders.length === 0) return <EmptyState icon="receipt-outline" title="No orders yet" message="Your orders will show up here." actionTitle="Start shopping" onAction={() => router.replace('/shop')} />;

    return (
        <ScrollView
            style={{ backgroundColor: colors.paper }}
            contentContainerStyle={{ padding: 16 }}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} tintColor={colors.accent} />}
        >
            {orders.map((order) => (
                <Pressable key={order.id} style={styles.card} onPress={() => router.push(`/orders/${order.id}`)}>
                    <View style={styles.head}>
                        <Text style={styles.id}>#{order.id.slice(0, 8).toUpperCase()}</Text>
                        <Text style={[styles.status, order.status === 'CANCELLED' && { color: colors.danger }]}>{statusLabel(order.status)}</Text>
                    </View>
                    <Text style={styles.meta}>
                        {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        {' · '}{order.paymentMethod}{order.payment ? ' · Paid' : ' · Not paid yet'}
                    </Text>
                    <View style={styles.thumbs}>
                        {order.items.slice(0, 4).map((item) => (
                            <Image key={item.id} source={item.product?.images?.[0]} style={styles.thumb} contentFit="cover" />
                        ))}
                        {order.items.length > 4 && <Text style={styles.meta}>+{order.items.length - 4}</Text>}
                        <Text style={styles.total}>{money(order.amount)}</Text>
                    </View>
                    <OrderTracker status={order.status} />
                </Pressable>
            ))}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    card: { backgroundColor: colors.white, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 14, marginBottom: 12 },
    head: { flexDirection: 'row', justifyContent: 'space-between' },
    id: { fontWeight: '700', color: colors.ink, fontSize: 15 },
    status: { color: colors.accentDark, fontWeight: '600', fontSize: 13 },
    meta: { color: colors.muted, fontSize: 12, marginTop: 4 },
    thumbs: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 6 },
    thumb: { width: 44, height: 54, borderRadius: 6, backgroundColor: colors.faint },
    total: { marginLeft: 'auto', fontWeight: '700', color: colors.ink, fontSize: 15 },
});
