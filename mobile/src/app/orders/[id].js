import { useCallback, useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import * as svc from '../../lib/services';
import { errorMessage } from '../../lib/api';
import { useShop } from '../../context/ShopContext';
import OrderTracker from '../../components/OrderTracker';
import { Button, Card, EmptyState, Input, Loading, Row } from '../../components/ui';
import { money, statusLabel } from '../../lib/checkout';
import { colors } from '../../lib/theme';

const RETURN_LABELS = {
    REQUESTED: 'Return requested, waiting for review',
    APPROVED: 'Return approved',
    REJECTED: 'Return request declined',
    COMPLETED: 'Return completed',
};

// One order: tracker, items, totals, invoice and return request.
export default function OrderDetailScreen() {
    const { id } = useLocalSearchParams();
    const { showToast } = useShop();
    const [order, setOrder] = useState(null);
    const [error, setError] = useState('');
    const [returnRequest, setReturnRequest] = useState(null);
    const [reason, setReason] = useState('');
    const [sending, setSending] = useState(false);
    const [downloading, setDownloading] = useState(false);

    const load = useCallback(async () => {
        try {
            setOrder(await svc.fetchMyOrder(id));
            const returns = await svc.fetchMyReturns().catch(() => []);
            setReturnRequest(returns.find((r) => r.orderId === id) || null);
        } catch (e) {
            setError(errorMessage(e, 'Could not load this order.'));
        }
    }, [id]);

    useEffect(() => { load(); }, [load]);

    if (error) return <EmptyState icon="alert-circle-outline" title="Order not found" message={error} />;
    if (!order) return <Loading />;

    const address = order.address || {};

    const onInvoice = async () => {
        setDownloading(true);
        try {
            await svc.downloadInvoice(order.id);
        } catch (e) {
            showToast(errorMessage(e, 'Could not download the invoice'), 'error');
        } finally {
            setDownloading(false);
        }
    };

    const onReturn = async () => {
        if (reason.trim().length < 10) return showToast('Please describe the reason in a bit more detail', 'error');
        setSending(true);
        try {
            setReturnRequest(await svc.createReturn(order.id, reason.trim()));
            showToast('Return request sent', 'success');
        } catch (e) {
            showToast(errorMessage(e, 'Could not send the return request'), 'error');
        } finally {
            setSending(false);
        }
    };

    return (
        <ScrollView style={{ backgroundColor: colors.paper }} contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
            <Card>
                <Text style={styles.id}>Order #{order.id.slice(0, 8).toUpperCase()}</Text>
                <Text style={styles.meta}>
                    Placed {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} · {statusLabel(order.status)}
                </Text>
                <OrderTracker status={order.status} />
                {!!order.trackingNumber && (
                    <Text style={styles.body}>
                        Tracking: {order.carrier ? `${order.carrier}, ` : ''}{order.trackingNumber}
                        {order.trackingUrl ? <Text style={styles.link} onPress={() => Linking.openURL(order.trackingUrl)}>  Track parcel</Text> : null}
                    </Text>
                )}
            </Card>

            <Card style={{ marginTop: 12 }}>
                {order.items.map((item) => (
                    <View key={item.id} style={styles.item}>
                        <Image source={item.product?.images?.[0]} style={styles.thumb} contentFit="cover" />
                        <View style={{ flex: 1, marginLeft: 10 }}>
                            <Text style={styles.body} numberOfLines={2}>{item.name}</Text>
                            <Text style={styles.meta}>Size {item.size} · Qty {item.quantity}</Text>
                        </View>
                        <Text style={styles.body}>{money(item.price * item.quantity)}</Text>
                    </View>
                ))}
                <View style={styles.divider} />
                <Row label="Subtotal" value={money(order.subtotal)} />
                {order.discountAmount > 0 && <Row label={`Discount${order.couponCode ? ` (${order.couponCode})` : ''}`} value={`- ${money(order.discountAmount)}`} />}
                <Row label="Tax" value={money(order.taxAmount)} />
                <Row label="Shipping" value={order.shippingFee > 0 ? money(order.shippingFee) : 'Free'} />
                <Row label="Total" value={money(order.amount)} bold />
                <Text style={styles.meta}>{order.paymentMethod} · {order.payment ? 'Paid' : 'Not paid yet'}</Text>
            </Card>

            <Card style={{ marginTop: 12 }}>
                <Text style={styles.label}>Delivery address</Text>
                <Text style={styles.body}>{address.firstName} {address.lastName}, {address.phone}</Text>
                <Text style={styles.body}>{address.street}, {address.city}, {address.state} {address.zipcode}, {address.country}</Text>
            </Card>

            <Button title="Download invoice" variant="outline" icon="document-outline" onPress={onInvoice} loading={downloading} style={{ marginTop: 12 }} />

            {order.status === 'DELIVERED' && (
                <Card style={{ marginTop: 12, marginBottom: 24 }}>
                    <Text style={styles.label}>Returns</Text>
                    {returnRequest ? (
                        <>
                            <Text style={styles.body}>{RETURN_LABELS[returnRequest.status] || returnRequest.status}</Text>
                            {!!returnRequest.adminNote && <Text style={styles.meta}>Note: {returnRequest.adminNote}</Text>}
                        </>
                    ) : (
                        <>
                            <Input placeholder="Why are you returning this order?" value={reason} onChangeText={setReason} multiline />
                            <Button title="Request a return" variant="outline" onPress={onReturn} loading={sending} />
                        </>
                    )}
                </Card>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    id: { fontSize: 17, fontWeight: '700', color: colors.ink },
    meta: { fontSize: 12, color: colors.muted, marginTop: 4 },
    body: { fontSize: 14, color: colors.ink, lineHeight: 20 },
    link: { color: colors.accentDark, fontWeight: '600' },
    label: { fontSize: 13, color: colors.muted, marginBottom: 6 },
    item: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    thumb: { width: 48, height: 58, borderRadius: 6, backgroundColor: colors.faint },
    divider: { height: 1, backgroundColor: colors.border, marginVertical: 8 },
});
