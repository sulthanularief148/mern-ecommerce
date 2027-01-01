import { useCallback, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import * as svc from '../../lib/services';
import { errorMessage } from '../../lib/api';
import { useLoad } from '../../lib/useLoad';
import { useShop } from '../../context/ShopContext';
import { money, orderNo, shortDate } from '../../lib/checkout';
import { colors, radius } from '../../lib/theme';
import { AddressText } from '../../components/AddressForm';
import OrderTracker from '../../components/OrderTracker';
import Thumb from '../../components/Thumb';
import { Button, Chip, EmptyState, ErrorState, Input, LinkText, Loading, MenuRow, Sheet, T, Totals } from '../../components/ui';

const CANCEL_REASONS = ['I changed my mind', 'I chose the wrong size', 'I found it cheaper', 'It takes too long', 'Something else'];
const PAID_BY = { COD: 'Cash on delivery', STRIPE: 'Card', RAZORPAY: 'Razorpay' };
const RETURN_NOTE = {
    REQUESTED: 'We have your request and will reply soon.', APPROVED: 'Approved. We will arrange the pickup.',
    REJECTED: 'We could not accept this one.', COMPLETED: 'All done.',
};

// One order: where it is, what is in it, the total, and what you can still do
// with it: buy again, invoice, cancel, return or exchange.
export default function OrderScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { user, authReady, products, returnDays, addToCart, loadCatalog, showToast } = useShop();
    const [sheet, setSheet] = useState('');
    const [busy, setBusy] = useState('');
    const [reason, setReason] = useState('');
    const [type, setType] = useState('RETURN');
    const [note, setNote] = useState('');

    const load = useCallback(async () => {
        const [order, returns] = await Promise.all([svc.fetchMyOrder(id), svc.fetchMyReturns().catch(() => [])]);
        return { order, request: returns.find((r) => r.orderId === id) };
    }, [id]);
    const { data, error, reload } = useLoad(load, Boolean(user));

    const title = <Stack.Screen options={{ title: `Order ${orderNo(id)}` }} />;
    if (authReady && !user) return <>{title}<EmptyState icon="cube-outline" title="Sign in to see this order" actionTitle="Sign in" onAction={() => router.push('/login')} /></>;
    if (error && !data) return <>{title}<ErrorState message={error} onRetry={reload} /></>;
    if (!data) return <>{title}<Loading /></>;
    const { order, request } = data;

    const canCancel = ['ORDER_PLACED', 'PACKING'].includes(order.status) && !order.payment;
    const daysSince = (new Date().getTime() - new Date(order.deliveredAt || order.updatedAt).getTime()) / 86400000;
    const canReturn = order.status === 'DELIVERED' && daysSince <= returnDays && !['REQUESTED', 'APPROVED'].includes(request?.status);

    // Runs one of the actions below and says how it went.
    const act = async (key, action, done, failed) => {
        setBusy(key);
        try {
            await action();
            setSheet('');
            if (done) showToast(done, 'success');
            await reload();
        } catch (e) {
            setSheet('');
            showToast(errorMessage(e, failed), 'error');
        }
        setBusy('');
    };
    const cancel = () => act('cancel', () => svc.cancelOrder(id, reason).then(loadCatalog), 'Your order is cancelled', "The order wasn't cancelled. Please try again.");
    const sendReturn = () => act('return', () => svc.createReturn(id, { type, reason: note.trim() }), 'Request sent', "Your request didn't send. Please try again.");
    const invoice = () => act('invoice', () => svc.downloadInvoice(id), '', "The invoice didn't download. Please try again.");
    const buyAgain = async () => {
        setBusy('again');
        let added = 0;
        for (const item of order.items) {
            const product = products.find((p) => p.id === item.productId);
            if (product && product.stock !== 0 && await addToCart(product, item.size, 1)) added += 1;
        }
        setBusy('');
        if (added) router.push('/cart');
        else showToast('These items are not on sale any more');
    };

    return (
        <View style={{ flex: 1, backgroundColor: colors.white }}>
            {title}
            <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 36, gap: 26 }}>
                <OrderTracker order={order} />
                {!!order.trackingNumber && (
                    <View style={styles.panel}><T w="semi">{order.carrier || 'Courier'}</T><T selectable>Tracking number {order.trackingNumber}</T>{!!order.trackingUrl && <LinkText title="Track with the courier" onPress={() => Linking.openURL(order.trackingUrl).catch(() => showToast("The courier's page didn't open", 'error'))} style={{ marginTop: 8 }} />}</View>
                )}
                {request && <View style={[styles.panel, { backgroundColor: colors.turmericSoft }]}><T w="semi">{request.type === 'EXCHANGE' ? 'Exchange' : 'Return'} request, {shortDate(request.createdAt)}</T><T>{RETURN_NOTE[request.status]}</T>{!!request.adminNote && <T>Note from us: {request.adminNote}</T>}</View>}
                <View>
                    <T w="semi" size={19}>Items</T>
                    {order.items.map((item) => (
                        <View key={item.id} style={styles.item}>
                            <Pressable onPress={() => router.push(`/product/${item.productId}`)}><Thumb src={item.product?.images?.[0]} width={74} /></Pressable>
                            <View style={{ flex: 1 }}>
                                <T w="medium" numberOfLines={2}>{item.name}</T><T size={15} color={colors.muted}>Size {item.size}, quantity {item.quantity}</T><T w="semi">{money(item.price * item.quantity)}</T>
                                {order.status === 'DELIVERED' && <LinkText title="Write a review" onPress={() => router.push(`/product/${item.productId}`)} style={{ marginTop: 4 }} />}
                            </View>
                        </View>
                    ))}
                </View>
                <View><T w="semi" size={19} style={{ marginBottom: 4 }}>Deliver to</T><AddressText address={order.address} /></View>
                <View>
                    <T w="semi" size={19} style={{ marginBottom: 4 }}>Payment</T>
                    <T style={{ marginBottom: 10 }}>{PAID_BY[order.paymentMethod]}, {order.payment ? 'paid' : order.paymentMethod === 'COD' ? 'pay on delivery' : 'not paid'}</T>
                    <Totals coupon={order.couponCode} totals={{ ...order, total: order.amount, pointsDiscount: Math.max(0, Math.round((order.subtotal - order.discountAmount + order.shippingFee + order.taxAmount - order.amount) * 100) / 100) }} />
                </View>
                <View style={{ borderTopWidth: 1, borderTopColor: colors.line }}>
                    <MenuRow icon="bag-handle-outline" title={busy === 'again' ? 'Adding to your bag' : 'Buy again'} onPress={buyAgain} />
                    <MenuRow icon="document-text-outline" title={busy === 'invoice' ? 'Downloading' : 'Get the invoice'} onPress={invoice} />
                    {canReturn && <MenuRow icon="refresh-outline" title="Return or exchange" onPress={() => setSheet('return')} />}
                    <MenuRow icon="help-circle-outline" title="Get help with this order" onPress={() => router.push('/contact')} last={!canCancel} />
                    {canCancel && <MenuRow icon="close-circle-outline" title="Cancel order" color={colors.madderDark} onPress={() => setSheet('cancel')} last />}
                </View>
            </ScrollView>

            <Sheet open={sheet === 'cancel'} onClose={() => setSheet('')} title="Cancel this order?" footer={<View style={{ flexDirection: 'row', gap: 12 }}><Button title="Keep it" variant="quiet" onPress={() => setSheet('')} style={{ flex: 1 }} /><Button title="Cancel order" variant="danger" onPress={cancel} loading={busy === 'cancel'} disabled={!reason} style={{ flex: 1 }} /></View>}>
                <T w="medium" style={{ marginBottom: 12 }}>What made you change your mind?</T>
                <View style={styles.chips}>{CANCEL_REASONS.map((r) => <Chip key={r} title={r} active={reason === r} onPress={() => setReason(r)} />)}</View>
            </Sheet>
            <Sheet open={sheet === 'return'} onClose={() => setSheet('')} title="Return or exchange" footer={<Button title="Send request" onPress={sendReturn} loading={busy === 'return'} disabled={note.trim().length < 10} />}>
                <View style={styles.chips}><Chip title="Return for a refund" active={type === 'RETURN'} onPress={() => setType('RETURN')} /><Chip title="Exchange" active={type === 'EXCHANGE'} onPress={() => setType('EXCHANGE')} /></View>
                <Input label={type === 'RETURN' ? 'Which item, and what is wrong?' : 'Which item, and what size or colour do you want?'} value={note} onChangeText={setNote} multiline maxLength={500} placeholder={type === 'RETURN' ? 'The blue shirt is too tight at the shoulders' : 'The blue shirt, size L in place of M'} hint={`You can ask within ${returnDays} days of delivery. Keep the tags on.`} style={{ marginTop: 18 }} />
            </Sheet>
        </View>
    );
}

const styles = StyleSheet.create({
    panel: { backgroundColor: colors.cloth, borderRadius: radius.photo, padding: 14, gap: 2 },
    item: { flexDirection: 'row', gap: 14, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.line },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
