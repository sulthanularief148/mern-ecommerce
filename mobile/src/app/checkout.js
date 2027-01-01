import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../context/ShopContext';
import * as svc from '../lib/services';
import { errorMessage } from '../lib/api';
import { Button, Card, EmptyState, Input, Row } from '../components/ui';
import { deliveryMethodsFor, estimatedDeliveryDate, estimateTotals, money } from '../lib/checkout';
import { RAZORPAY_KEY } from '../lib/config';
import { colors, radius } from '../lib/theme';

const STEPS = ['Details', 'Address', 'Delivery', 'Payment', 'Review'];

// Checkout in five steps, like client/src/pages/Checkout.jsx.
export default function CheckoutScreen() {
    const router = useRouter();
    const {
        user, cartItems, cartAmount, loadCart, settings,
        appliedCoupon, removeCoupon, deliveryMethod, setDeliveryMethod, showToast,
    } = useShop();

    const [step, setStep] = useState(0);
    const [form, setForm] = useState({
        firstName: user?.name?.split(' ')[0] || '',
        lastName: user?.name?.split(' ').slice(1).join(' ') || '',
        email: user?.email || '',
        countryCode: '+91',
        phone: '',
        street: '', city: '', state: '', zipcode: '', country: 'India',
    });
    const [errors, setErrors] = useState({});
    const [method, setMethod] = useState('cod');
    const [placing, setPlacing] = useState(false);
    const [pointsBalance, setPointsBalance] = useState(0);
    const [pointsInput, setPointsInput] = useState('');
    const [points, setPoints] = useState({ points: 0, discount: 0 });

    useEffect(() => {
        svc.fetchLoyaltySummary().then((d) => setPointsBalance(d.balance || 0)).catch(() => {});
    }, []);

    if (!user) return <EmptyState icon="lock-closed-outline" title="Please log in" actionTitle="Log in" onAction={() => router.push('/login')} />;
    if (cartItems.length === 0) return <EmptyState icon="bag-outline" title="Your cart is empty" actionTitle="Go shopping" onAction={() => router.replace('/shop')} />;

    const methods = deliveryMethodsFor(settings);
    const totals = estimateTotals({
        subtotal: cartAmount, discountAmount: appliedCoupon?.discountAmount || 0,
        pointsDiscount: points.discount, deliveryMethod, settings,
    });
    const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

    const check = (fields) => {
        const next = {};
        fields.forEach((name) => {
            const v = String(form[name] || '').trim();
            if (!v) next[name] = 'Required';
            else if (name === 'email' && !/\S+@\S+\.\S+/.test(v)) next[name] = 'Enter a valid email';
            else if (name === 'zipcode' && !/^\d{5,6}$/.test(v)) next[name] = 'Enter a 5 or 6 digit PIN code';
            else if (name === 'phone' && !/^\d{6,14}$/.test(v)) next[name] = 'Enter digits only';
        });
        setErrors(next);
        return Object.keys(next).length === 0;
    };

    const next = () => {
        if (step === 0 && !check(['firstName', 'lastName', 'email', 'phone'])) return;
        if (step === 1 && !check(['street', 'city', 'state', 'zipcode', 'country'])) return;
        setStep((s) => Math.min(s + 1, STEPS.length - 1));
    };

    const applyPoints = async () => {
        const n = Number(pointsInput);
        if (!n || n <= 0) return showToast('Enter how many points to use', 'error');
        try {
            const quote = await svc.quoteRedemption(n);
            setPoints({ points: quote.points, discount: Number(quote.discount) });
            showToast(`${quote.points} points applied`, 'success');
        } catch (e) {
            showToast(errorMessage(e, 'Could not use those points'), 'error');
        }
    };

    const placeOrder = async () => {
        const { countryCode, ...rest } = form;
        const address = Object.fromEntries(Object.entries({ ...rest, phone: `${countryCode}${form.phone}` }).map(([k, v]) => [k, String(v).trim()]));
        const options = {
            couponCode: appliedCoupon?.code,
            deliveryMethod,
            redeemPoints: points.points || undefined,
        };
        setPlacing(true);
        try {
            if (method === 'cod') {
                const order = await svc.placeOrderCOD(address, options);
                await loadCart();
                removeCoupon();
                router.replace(`/order-success/${order.id}`);
            } else if (method === 'stripe') {
                const { sessionUrl, orderId } = await svc.placeOrderStripe(address, options);
                router.replace({ pathname: '/pay', params: { provider: 'stripe', orderId, url: sessionUrl } });
            } else {
                const { order, orderId } = await svc.placeOrderRazorpay(address, options);
                router.replace({
                    pathname: '/pay',
                    params: {
                        provider: 'razorpay', orderId, razorpayOrderId: order.id,
                        amount: String(order.amount), currency: order.currency,
                        name: `${form.firstName} ${form.lastName}`.trim(), email: form.email, phone: address.phone,
                    },
                });
            }
        } catch (e) {
            showToast(errorMessage(e, 'Could not place your order'), 'error');
        } finally {
            setPlacing(false);
        }
    };

    const payOptions = [
        { key: 'cod', label: 'Cash on delivery', icon: 'cash-outline' },
        { key: 'stripe', label: 'Card (Stripe)', icon: 'card-outline' },
        ...(RAZORPAY_KEY ? [{ key: 'razorpay', label: 'UPI, cards, netbanking (Razorpay)', icon: 'wallet-outline' }] : []),
    ];

    return (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
            <View style={styles.steps}>
                {STEPS.map((label, i) => (
                    <View key={label} style={styles.stepItem}>
                        <View style={[styles.stepDot, i <= step && styles.stepDotOn]}>
                            {i < step ? <Ionicons name="checkmark" size={12} color="#fff" /> : <Text style={[styles.stepNum, i <= step && { color: '#fff' }]}>{i + 1}</Text>}
                        </View>
                        <Text style={[styles.stepLabel, i === step && { color: colors.ink, fontWeight: '600' }]}>{label}</Text>
                    </View>
                ))}
            </View>

            <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
                {step === 0 && (
                    <>
                        <View style={styles.two}>
                            <Input label="First name" value={form.firstName} onChangeText={set('firstName')} error={errors.firstName} style={{ flex: 1 }} />
                            <Input label="Last name" value={form.lastName} onChangeText={set('lastName')} error={errors.lastName} style={{ flex: 1 }} />
                        </View>
                        <Input label="Email" value={form.email} onChangeText={set('email')} error={errors.email} autoCapitalize="none" keyboardType="email-address" />
                        <View style={styles.two}>
                            <Input label="Code" value={form.countryCode} onChangeText={set('countryCode')} style={{ width: 80 }} keyboardType="phone-pad" />
                            <Input label="Phone" value={form.phone} onChangeText={(v) => set('phone')(v.replace(/\D/g, ''))} error={errors.phone} keyboardType="phone-pad" style={{ flex: 1 }} />
                        </View>
                    </>
                )}

                {step === 1 && (
                    <>
                        <Input label="Street address" value={form.street} onChangeText={set('street')} error={errors.street} />
                        <View style={styles.two}>
                            <Input label="City" value={form.city} onChangeText={set('city')} error={errors.city} style={{ flex: 1 }} />
                            <Input label="State" value={form.state} onChangeText={set('state')} error={errors.state} style={{ flex: 1 }} />
                        </View>
                        <View style={styles.two}>
                            <Input label="PIN code" value={form.zipcode} onChangeText={set('zipcode')} error={errors.zipcode} keyboardType="number-pad" style={{ flex: 1 }} />
                            <Input label="Country" value={form.country} onChangeText={set('country')} error={errors.country} style={{ flex: 1 }} />
                        </View>
                    </>
                )}

                {step === 2 && Object.entries(methods).map(([key, opt]) => {
                    const free = key === 'STANDARD' && cartAmount - (appliedCoupon?.discountAmount || 0) >= totals.freeShippingThreshold;
                    return (
                        <Choice
                            key={key}
                            selected={deliveryMethod === key}
                            onPress={() => setDeliveryMethod(key)}
                            icon={key === 'EXPRESS' ? 'flash-outline' : 'cube-outline'}
                            title={opt.label}
                            subtitle={`Arrives ${estimatedDeliveryDate(key)}`}
                            right={free ? 'Free' : money(opt.fee)}
                        />
                    );
                })}

                {step === 3 && (
                    <>
                        {payOptions.map((p) => (
                            <Choice key={p.key} selected={method === p.key} onPress={() => setMethod(p.key)} icon={p.icon} title={p.label} />
                        ))}
                        {pointsBalance > 0 && (
                            <Card style={{ marginTop: 8 }}>
                                <Text style={styles.small}>You have {pointsBalance} loyalty points.</Text>
                                {points.points > 0 ? (
                                    <View style={[styles.two, { alignItems: 'center', marginTop: 8 }]}>
                                        <Text style={{ flex: 1, color: colors.ink }}>{points.points} points used (- {money(points.discount)})</Text>
                                        <Pressable onPress={() => { setPoints({ points: 0, discount: 0 }); setPointsInput(''); }}>
                                            <Text style={{ color: colors.danger }}>Remove</Text>
                                        </Pressable>
                                    </View>
                                ) : (
                                    <View style={[styles.two, { marginTop: 8 }]}>
                                        <Input placeholder="Points to use" value={pointsInput} onChangeText={setPointsInput} keyboardType="number-pad" style={{ flex: 1, marginBottom: 0 }} />
                                        <Button title="Use" onPress={applyPoints} style={{ height: 48 }} />
                                    </View>
                                )}
                            </Card>
                        )}
                    </>
                )}

                {step === 4 && (
                    <>
                        <Card>
                            <Text style={styles.cardTitle}>Deliver to</Text>
                            <Text style={styles.body}>{form.firstName} {form.lastName}, {form.countryCode}{form.phone}</Text>
                            <Text style={styles.body}>{form.street}, {form.city}, {form.state} {form.zipcode}, {form.country}</Text>
                            <Text style={[styles.small, { marginTop: 6 }]}>{methods[deliveryMethod]?.label} · {payOptions.find((p) => p.key === method)?.label}</Text>
                        </Card>
                        <Card style={{ marginTop: 12 }}>
                            {cartItems.map((item) => (
                                <Row key={item.id} label={`${item.product?.name} (${item.size}) × ${item.quantity}`} value={money(Number(item.product?.price || 0) * item.quantity)} />
                            ))}
                        </Card>
                    </>
                )}

                <Card style={{ marginTop: 12 }}>
                    <Row label="Subtotal" value={money(totals.subtotal)} />
                    {totals.discountAmount > 0 && <Row label={`Coupon ${appliedCoupon?.code}`} value={`- ${money(totals.discountAmount)}`} valueColor={colors.success} />}
                    {totals.pointsDiscount > 0 && <Row label="Points" value={`- ${money(totals.pointsDiscount)}`} valueColor={colors.success} />}
                    <Row label={`Tax (${Math.round(totals.taxRate * 100)}%)`} value={money(totals.taxAmount)} />
                    <Row label="Shipping" value={totals.shippingFee === 0 ? 'Free' : money(totals.shippingFee)} />
                    <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 8 }} />
                    <Row label="Total" value={money(totals.total)} bold />
                    <Text style={[styles.small, { marginTop: 4 }]}>The final amount is confirmed by the store when you place the order.</Text>
                </Card>

                <View style={[styles.two, { marginTop: 16, marginBottom: 32 }]}>
                    {step > 0 && <Button title="Back" variant="outline" onPress={() => setStep((s) => s - 1)} style={{ flex: 1 }} />}
                    {step < STEPS.length - 1 ? (
                        <Button title="Continue" onPress={next} style={{ flex: 2 }} />
                    ) : (
                        <Button title={method === 'cod' ? 'Place order' : 'Continue to payment'} icon="lock-closed" onPress={placeOrder} loading={placing} style={{ flex: 2 }} />
                    )}
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

function Choice({ selected, onPress, icon, title, subtitle, right }) {
    return (
        <Pressable onPress={onPress} style={[styles.choice, selected && styles.choiceOn]}>
            <Ionicons name={selected ? 'radio-button-on' : 'radio-button-off'} size={20} color={selected ? colors.accentDark : colors.muted} />
            <Ionicons name={icon} size={20} color={colors.ink} style={{ marginLeft: 10 }} />
            <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.choiceTitle}>{title}</Text>
                {!!subtitle && <Text style={styles.small}>{subtitle}</Text>}
            </View>
            {!!right && <Text style={styles.choiceTitle}>{right}</Text>}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    steps: { flexDirection: 'row', paddingHorizontal: 8, paddingVertical: 12, backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border },
    stepItem: { flex: 1, alignItems: 'center' },
    stepDot: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
    stepDotOn: { backgroundColor: colors.accent, borderColor: colors.accent },
    stepNum: { fontSize: 11, color: colors.muted, fontWeight: '600' },
    stepLabel: { fontSize: 10, color: colors.muted, marginTop: 4 },
    two: { flexDirection: 'row', gap: 10 },
    choice: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, marginBottom: 10 },
    choiceOn: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
    choiceTitle: { fontSize: 15, color: colors.ink, fontWeight: '500' },
    small: { fontSize: 12, color: colors.muted },
    cardTitle: { fontSize: 13, color: colors.muted, marginBottom: 4 },
    body: { fontSize: 14, color: colors.ink, lineHeight: 20 },
});
