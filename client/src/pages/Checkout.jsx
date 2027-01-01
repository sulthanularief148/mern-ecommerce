import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useShop } from '../context/ShopContext';
import { usePageTitle } from '../context/PageTitle';
import { deliveryMethodsFor, estimatedDeliveryDate, estimateTotals, money } from '../constant/checkout';
import { useSignedIn } from '../lib/useSignedIn';
import { payWithRazorpay } from '../lib/razorpay';
import { trackEvent } from '../lib/analytics';
import { handleAxiosError } from '../../utils/handleAxiosError';
import { createAddress, fetchAddresses } from '../services/addressApi';
import { fetchLoyaltySummary } from '../services/loyaltyApi';
import * as orderApi from '../services/orderApi';
import AddressForm from '../components/AddressForm';
import AddressText from '../components/AddressText';
import CouponBox from '../components/CouponBox';
import Icon from '../components/Icon';
import Totals from '../components/Totals';
import { ProductPhoto } from '../components/ProductCard';
import { RowsSkeleton } from '../components/Skeletons';
import { Button, Empty, ErrorState, Sheet } from '../components/ui';

const PAYMENTS = {
    COD: { title: 'Cash on delivery', note: 'Pay when it reaches you', icon: 'cash' },
    RAZORPAY: { title: 'UPI, card or net banking', note: 'Paid safely through Razorpay', icon: 'card' },
    STRIPE: { title: 'Credit or debit card', note: 'Paid safely through Stripe', icon: 'card' },
};

const Part = ({ title, action, children }) => (
    <section className="border-b border-line py-6 first:pt-0 last:border-0">
        <div className="mb-3 flex items-center justify-between gap-4"><h2 className="text-xl font-semibold">{title}</h2>{action}</div>
        {children}
    </section>
);

const Option = ({ name, checked, onChange, children }) => (
    <label className={`flex cursor-pointer items-center gap-3.5 rounded-lg border p-4 transition-colors ${checked ? 'border-indigo-600 bg-indigo-50' : 'border-line hover:border-indigo-400'}`}>
        <input type="radio" name={name} checked={checked} onChange={onChange} className="h-5 w-5 shrink-0 accent-indigo-600" />
        {children}
    </label>
);

const Checkout = () => {
    usePageTitle('Checkout');
    const ready = useSignedIn();
    const navigate = useNavigate();
    const { user, cartItems, bagReady, cartAmount, loadCart, loadCatalog, settings, appliedCoupon, removeCoupon, deliveryMethod, setDeliveryMethod, store } = useShop();

    const [addresses, setAddresses] = useState(null);
    const [addressError, setAddressError] = useState('');
    const [addressId, setAddressId] = useState('');
    const [sheet, setSheet] = useState('');
    const [points, setPoints] = useState({ balance: 0, value: 0 });
    const [spendPoints, setSpendPoints] = useState(false);
    const [payment, setPayment] = useState('');
    const [placing, setPlacing] = useState(false);
    const [placed, setPlaced] = useState(false);

    const loadAddresses = () => {
        setAddressError('');
        fetchAddresses().then((list) => {
            setAddresses(list);
            setAddressId((id) => id || (list.find((a) => a.isDefault) || list[0])?.id || '');
        }).catch((error) => setAddressError(handleAxiosError(error, 'Please try again.')));
    };
    useEffect(() => {
        if (!ready) return;
        loadAddresses();
        loadCart();
        fetchLoyaltySummary().then((d) => setPoints({ balance: d.balance, value: d.pointValueInCurrency })).catch(() => {});
    }, [ready, loadCart]);

    const methods = deliveryMethodsFor(settings);
    const on = settings?.paymentMethods || { cod: true };
    const payments = [on.razorpay && 'RAZORPAY', on.stripe && 'STRIPE', on.cod && 'COD'].filter(Boolean);
    const chosen = payments.includes(payment) ? payment : payments[0];

    const base = { subtotal: cartAmount, discountAmount: appliedCoupon?.discountAmount || 0, deliveryMethod, storeSettings: settings };
    const before = estimateTotals(base).total;
    // Spend only as many points as the order needs.
    const spend = spendPoints && points.value > 0 ? Math.min(points.balance, Math.ceil(before / points.value)) : 0;
    const totals = estimateTotals({ ...base, pointsDiscount: Math.round(spend * points.value * 100) / 100 });
    const address = addresses?.find((a) => a.id === addressId);

    if (!ready || !bagReady || (!addresses && !addressError)) return <div className="page pt-6"><RowsSkeleton /></div>;
    if (addressError) return <ErrorState message={addressError} onRetry={loadAddresses} />;
    if (!cartItems.length && !placed) return <Empty icon="bag" title="Your bag is empty" action={<Button to="/shop">Start shopping</Button>}>Add something first, then come back to check out.</Empty>;

    const saveAddress = async (form) => {
        try {
            const saved = await createAddress(form);
            setAddresses((list) => [...list.map((a) => (saved.isDefault ? { ...a, isDefault: false } : a)), saved]);
            setAddressId(saved.id);
            setSheet('');
        } catch (error) {
            toast.error(handleAxiosError(error, "The address didn't save. Please try again."));
        }
    };

    const finish = async (id) => {
        setPlaced(true);
        trackEvent('purchase', { transaction_id: id, value: totals.total, currency: 'INR' });
        removeCoupon();
        navigate(`/order/success/${id}`, { replace: true });
        loadCart();
        loadCatalog();
    };

    const place = async () => {
        if (!address) { setSheet('new'); return; }
        const { firstName, lastName, phone, street, city, state, zipcode, country } = address;
        const to = { firstName, lastName, phone, street, city, state, zipcode, country, email: user.email };
        const options = { couponCode: appliedCoupon?.code, deliveryMethod, redeemPoints: spend || undefined };
        setPlacing(true);
        try {
            if (chosen === 'COD') {
                const order = await orderApi.placeOrderCOD(to, options);
                await finish(order.id);
            } else if (chosen === 'STRIPE') {
                const { sessionUrl } = await orderApi.placeOrderStripe(to, options);
                window.location.href = sessionUrl;
                return;
            } else {
                const { order, orderId } = await orderApi.placeOrderRazorpay(to, options);
                const receipt = await payWithRazorpay({ key: settings?.razorpayKeyId || import.meta.env.VITE_RAZORPAY_API_KEY, order, user, name: store.name }).catch((error) => { toast.error(error.message); return null; });
                if (!receipt) {
                    // Put the items back on the shelf; the bag is still full.
                    await orderApi.cancelOrder(orderId, 'Payment was not completed').catch(() => {});
                    toast.info('Payment not finished. Your bag is still here.');
                } else {
                    await orderApi.verifyRazorpay(receipt);
                    await finish(orderId);
                }
            }
        } catch (error) {
            toast.error(handleAxiosError(error, "Your order didn't go through. Please try again."));
            loadCart();
            loadCatalog();
        }
        setPlacing(false);
    };

    const placeButton = (className) => <Button onClick={place} busy={placing} disabled={!chosen} className={className}>{chosen === 'COD' ? 'Place order' : `Pay ${money(totals.total)}`}</Button>;

    return (
        <div className="page pt-5 md:pt-10">
            <h2 className="display mb-8 hidden text-4xl md:block">Checkout</h2>
            <div className="lg:grid lg:grid-cols-[1fr_400px] lg:gap-16">
                <div>
                    <Part title="Deliver to" action={address && <button type="button" onClick={() => setSheet('pick')} className="py-1 font-semibold text-indigo-600">Change</button>}>
                        {address ? <div className="rounded-swatch bg-cloth p-4"><p className="mb-1 text-sm font-medium text-indigo-600">{address.label}</p><AddressText address={address} /></div>
                            : <AddressForm name={user.name} onSave={saveAddress} saveText="Use this address" showDefault={false} />}
                    </Part>
                    <Part title="Delivery">
                        <div className="space-y-3">
                            {Object.entries(methods).map(([key, m]) => {
                                const fee = estimateTotals({ ...base, deliveryMethod: key }).shippingFee;
                                return (
                                    <Option key={key} name="delivery" checked={deliveryMethod === key} onChange={() => setDeliveryMethod(key)}>
                                        <span className="flex-1"><span className="block font-semibold">{m.label}</span><span className="text-[15px] text-muted">{estimatedDeliveryDate(key)}</span></span>
                                        <span className={`price font-semibold ${fee === 0 ? 'text-leaf-700' : ''}`}>{fee === 0 ? 'Free' : money(fee)}</span>
                                    </Option>
                                );
                            })}
                        </div>
                    </Part>
                    <Part title="Payment">
                        {payments.length === 0 ? <p className="rounded-lg bg-madder-50 p-4">We can&rsquo;t take orders online right now. Please call {store.phone}.</p> : (
                            <div className="space-y-3">
                                {payments.map((key) => (
                                    <Option key={key} name="payment" checked={chosen === key} onChange={() => setPayment(key)}>
                                        <span className="flex-1"><span className="block font-semibold">{PAYMENTS[key].title}</span><span className="text-[15px] text-muted">{PAYMENTS[key].note}</span></span>
                                        <Icon name={PAYMENTS[key].icon} className="h-6 w-6 text-indigo-600" />
                                    </Option>
                                ))}
                            </div>
                        )}
                    </Part>
                </div>
                <div className="lg:sticky lg:top-24 lg:self-start">
                    <Part title="Your order">
                        <ul className="rail -mx-4 px-4 pb-1 lg:mx-0 lg:block lg:max-h-72 lg:space-y-3 lg:overflow-y-auto lg:px-0">
                            {cartItems.map((item) => (
                                <li key={item.id} className="w-[76px] lg:flex lg:w-auto lg:items-center lg:gap-4">
                                    <div className="relative h-24 w-[76px] shrink-0 overflow-hidden rounded-swatch bg-cloth"><ProductPhoto product={item.product} /><span className="price absolute bottom-0 right-0 bg-white px-1.5 text-sm font-semibold lg:hidden">{item.size}{item.quantity > 1 && ` x${item.quantity}`}</span></div>
                                    <div className="hidden min-w-0 flex-1 lg:block"><p className="line-clamp-2">{item.product.name}</p><p className="text-sm text-muted">Size {item.size}, quantity {item.quantity}</p></div>
                                    <span className="price hidden font-semibold lg:block">{money(item.product.price * item.quantity)}</span>
                                </li>
                            ))}
                        </ul>
                        <div className="mt-5 space-y-4">
                            <CouponBox />
                            {points.balance > 0 && points.value > 0 && (
                                <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-line p-4"><input type="checkbox" checked={spendPoints} onChange={(e) => setSpendPoints(e.target.checked)} className="h-5 w-5 accent-indigo-600" /><span><span className="block font-medium">Use my points</span><span className="text-[15px] text-muted">{points.balance} points, worth {money(points.balance * points.value)}</span></span></label>
                            )}
                            <Totals totals={totals} coupon={appliedCoupon?.code} />
                            {placeButton('hidden w-full md:inline-flex')}
                        </div>
                    </Part>
                </div>
            </div>

            <div className="safe-b fixed inset-x-0 bottom-0 z-20 bg-white shadow-bar md:hidden">
                <div className="flex items-center gap-4 px-4 py-2.5"><div><p className="price text-lg font-bold leading-tight">{money(totals.total)}</p><p className="text-sm text-muted">To pay</p></div>{placeButton('flex-1')}</div>
            </div>

            <Sheet open={sheet === 'pick'} onClose={() => setSheet('')} title="Deliver to" footer={<Button variant="secondary" className="w-full" onClick={() => setSheet('new')}>Add a new address</Button>}>
                <div className="space-y-3">{addresses.map((a) => <Option key={a.id} name="address" checked={a.id === addressId} onChange={() => { setAddressId(a.id); setSheet(''); }}><div><p className="text-sm font-medium text-indigo-600">{a.label}</p><AddressText address={a} /></div></Option>)}</div>
            </Sheet>
            <Sheet open={sheet === 'new'} onClose={() => setSheet('')} title="New address"><AddressForm name={user.name} onSave={saveAddress} saveText="Save and use" /></Sheet>
        </div>
    );
};

export default Checkout;
