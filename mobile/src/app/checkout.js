import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../context/ShopContext';
import * as svc from '../lib/services';
import { errorMessage } from '../lib/api';
import { deliveryMethodsFor, estimatedDeliveryDate, estimateTotals, money } from '../lib/checkout';
import { RAZORPAY_KEY } from '../lib/config';
import { readNote, writeNote } from '../lib/storage';
import { colors, radius } from '../lib/theme';
import AddressForm, { AddressText } from '../components/AddressForm';
import CouponBox from '../components/CouponBox';
import Thumb from '../components/Thumb';
import { BottomBar, Button, EmptyState, ErrorState, LinkText, Loading, Option, Sheet, T, Totals } from '../components/ui';

const PAYMENTS = {
    COD: ['Cash on delivery', 'Pay when it reaches you', 'cash-outline'],
    RAZORPAY: ['UPI, card or net banking', 'Paid safely through Razorpay', 'phone-portrait-outline'],
    STRIPE: ['Credit or debit card', 'Paid safely through Stripe', 'card-outline'],
};

// A server from before the redesign can't keep addresses. Then the last one
// is kept on this phone instead.
async function loadAddresses() {
    try {
        return await svc.fetchAddresses();
    } catch (error) {
        if (error.response?.status === 404) return readNote('address', []);
        throw error;
    }
}
async function addAddress(form) {
    try {
        return await svc.createAddress(form);
    } catch (error) {
        if (error.response?.status !== 404) throw error;
        const address = { ...form, id: 'phone' };
        writeNote('address', [address]);
        return address;
    }
}

const Part = ({ title, action, onAction, children }) => (
    <View style={styles.part}>
        <View style={styles.partHead}><T w="semi" size={19}>{title}</T>{action && <LinkText title={action} onPress={onAction} />}</View>
        {children}
    </View>
);

// Everything on one page, like client/src/pages/Checkout.jsx: where to, how
// fast, how to pay, and the total. The button to order stays at the bottom.
export default function CheckoutScreen() {
    const router = useRouter();
    const { user, cartItems, bagReady, cartAmount, loadCart, loadCatalog, settings, appliedCoupon, removeCoupon, deliveryMethod, setDeliveryMethod, showToast } = useShop();

    const [addresses, setAddresses] = useState(null);
    const [failed, setFailed] = useState('');
    const [addressId, setAddressId] = useState('');
    const [sheet, setSheet] = useState('');
    const [points, setPoints] = useState({ balance: 0, value: 0 });
    const [spendPoints, setSpendPoints] = useState(false);
    const [payment, setPayment] = useState('');
    const [placing, setPlacing] = useState(false);

    const load = useCallback(() => loadAddresses().then((list) => {
        setFailed('');
        setAddresses(list);
        setAddressId((id) => id || (list.find((a) => a.isDefault) || list[0])?.id || '');
    }).catch((e) => setFailed(errorMessage(e, 'Please try again.'))), []);

    useEffect(() => {
        if (!user) return;
        load();
        loadCart();
        svc.fetchLoyaltySummary().then((d) => setPoints({ balance: d.balance, value: d.pointValueInCurrency || 0 })).catch(() => {});
    }, [user, load, loadCart]);

    if (!user) return <EmptyState icon="person-outline" title="Sign in to check out" message="Your bag stays as it is." actionTitle="Sign in" onAction={() => router.push('/login')} />;
    if (failed) return <ErrorState message={failed} onRetry={load} />;
    if (!bagReady || !addresses) return <Loading />;
    if (!cartItems.length && !placing) return <EmptyState title="Your bag is empty" actionTitle="Start shopping" onAction={() => router.replace('/shop')} />;

    const on = settings?.paymentMethods || { cod: true, stripe: true, razorpay: Boolean(RAZORPAY_KEY) };
    const payments = [on.razorpay && 'RAZORPAY', on.stripe && 'STRIPE', on.cod && 'COD'].filter(Boolean);
    const chosen = payments.includes(payment) ? payment : payments[0];

    const base = { subtotal: cartAmount, discountAmount: appliedCoupon?.discountAmount || 0, deliveryMethod, settings };
    // Spend only as many points as the order needs.
    const spend = spendPoints && points.value > 0 ? Math.min(points.balance, Math.ceil(estimateTotals(base).total / points.value)) : 0;
    const totals = estimateTotals({ ...base, pointsDiscount: Math.round(spend * points.value * 100) / 100 });
    const address = addresses.find((a) => a.id === addressId);

    const saveAddress = async (form) => {
        try {
            const saved = await addAddress(form);
            setAddresses((list) => [...list.filter((a) => a.id !== saved.id), saved]);
            setAddressId(saved.id);
            setSheet('');
        } catch (e) {
            showToast(errorMessage(e, "The address didn't save. Please try again."), 'error');
        }
    };

    const place = async () => {
        if (!address) { setSheet('new'); return; }
        const { firstName, lastName, phone, street, city, state, zipcode, country } = address;
        const to = { firstName, lastName, phone, street, city, state, zipcode, country, email: user.email };
        const options = { couponCode: appliedCoupon?.code, deliveryMethod, redeemPoints: spend || undefined };
        setPlacing(true);
        try {
            if (chosen === 'COD') {
                const order = await svc.placeOrderCOD(to, options);
                removeCoupon();
                router.replace(`/order-success/${order.id}`);
                loadCart();
                loadCatalog();
                return;
            }
            if (chosen === 'STRIPE') {
                const { sessionUrl, orderId } = await svc.placeOrderStripe(to, options);
                router.replace({ pathname: '/pay', params: { provider: 'stripe', orderId, url: sessionUrl } });
                return;
            }
            const { order, orderId } = await svc.placeOrderRazorpay(to, options);
            router.replace({
                pathname: '/pay',
                params: { provider: 'razorpay', orderId, razorpayOrderId: order.id, amount: String(order.amount), currency: order.currency, key: settings?.razorpayKeyId || RAZORPAY_KEY, name: user.name, email: user.email, phone },
            });
        } catch (e) {
            showToast(errorMessage(e, "Your order didn't go through. Please try again."), 'error');
            loadCart();
            loadCatalog();
            setPlacing(false);
        }
    };

    return (
        <View style={{ flex: 1, backgroundColor: colors.white }}>
            <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
                <Part title="Deliver to" action={address && 'Change'} onAction={() => setSheet('pick')}>
                    {address ? <View style={styles.address}><T w="medium" size={14} color={colors.indigo}>{address.label}</T><AddressText address={address} /></View>
                        : <AddressForm name={user.name} onSave={saveAddress} saveText="Use this address" />}
                </Part>
                <Part title="Delivery">
                    {Object.entries(deliveryMethodsFor(settings)).map(([key, method]) => {
                        const fee = estimateTotals({ ...base, deliveryMethod: key }).shippingFee;
                        return (
                            <Option key={key} selected={deliveryMethod === key} onPress={() => setDeliveryMethod(key)} right={<T w="semi" color={fee ? colors.ink : colors.leaf}>{fee ? money(fee) : 'Free'}</T>}>
                                <T w="semi">{method.label}</T><T size={15} color={colors.muted}>{estimatedDeliveryDate(key)}</T>
                            </Option>
                        );
                    })}
                </Part>
                <Part title="Payment">
                    {payments.length === 0 && <T>{`We can’t take orders in the app right now. Please contact us${settings?.supportPhone ? ` on ${settings.supportPhone}` : ''}.`}</T>}
                    {payments.map((key) => (
                        <Option key={key} selected={chosen === key} onPress={() => setPayment(key)} right={<Ionicons name={PAYMENTS[key][2]} size={24} color={colors.indigo} />}>
                            <T w="semi">{PAYMENTS[key][0]}</T><T size={15} color={colors.muted}>{PAYMENTS[key][1]}</T>
                        </Option>
                    ))}
                </Part>
                <View style={{ paddingTop: 22 }}>
                    <T w="semi" size={19} style={{ marginBottom: 12 }}>Your order</T>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
                        {cartItems.map((item) => <View key={item.id}><Thumb src={item.product?.images?.[0]} width={76} /><View style={styles.size}><T w="semi" size={14}>{item.size}{item.quantity > 1 ? ` x${item.quantity}` : ''}</T></View></View>)}
                    </ScrollView>
                    <View style={{ gap: 14, marginTop: 18 }}>
                        <CouponBox />
                        {points.balance > 0 && points.value > 0 && <Option selected={spendPoints} onPress={() => setSpendPoints(!spendPoints)}><T w="medium">Use my points</T><T size={15} color={colors.muted}>{points.balance} points, worth {money(points.balance * points.value)}</T></Option>}
                        <Totals totals={totals} coupon={appliedCoupon?.code} />
                    </View>
                </View>
            </ScrollView>
            <BottomBar>
                <View><T w="bold" size={19}>{money(totals.total)}</T><T size={14} color={colors.muted}>To pay</T></View>
                <Button title={chosen === 'COD' ? 'Place order' : 'Go to payment'} onPress={place} loading={placing} disabled={!chosen} style={{ flex: 1 }} />
            </BottomBar>
            {/* One panel for both steps, because an iPhone can't open a second one while the first is closing. */}
            <Sheet
                open={Boolean(sheet)} onClose={() => setSheet('')} title={sheet === 'new' ? 'New address' : 'Deliver to'}
                footer={sheet === 'pick' && <Button title="Add a new address" variant="secondary" onPress={() => setSheet('new')} />}
            >
                {sheet === 'new' ? <AddressForm name={user.name} onSave={saveAddress} saveText="Save and use" />
                    : addresses.map((a) => <Option key={a.id} selected={a.id === addressId} onPress={() => { setAddressId(a.id); setSheet(''); }}><T w="medium" size={14} color={colors.indigo}>{a.label}</T><AddressText address={a} /></Option>)}
            </Sheet>
        </View>
    );
}

const styles = StyleSheet.create({
    part: { borderBottomWidth: 1, borderBottomColor: colors.line, paddingTop: 20, paddingBottom: 14 },
    partHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
    address: { backgroundColor: colors.cloth, borderRadius: radius.photo, padding: 14, marginBottom: 8 },
    size: { position: 'absolute', right: 0, bottom: 0, backgroundColor: colors.white, paddingHorizontal: 6 },
});
