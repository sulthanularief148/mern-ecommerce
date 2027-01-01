import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useShop } from '../context/ShopContext';
import { usePageTitle } from '../context/PageTitle';
import { money } from '../constant/checkout';
import { shortDate } from '../lib/dates';
import { useLoad } from '../lib/useLoad';
import { useSignedIn } from '../lib/useSignedIn';
import { handleAxiosError } from '../../utils/handleAxiosError';
import { cancelOrder, downloadInvoice, fetchMyOrder } from '../services/orderApi';
import { createReturn, fetchMyReturns } from '../services/returnApi';
import AddressText from '../components/AddressText';
import OrderTracker from '../components/OrderTracker';
import Totals from '../components/Totals';
import { ProductPhoto } from '../components/ProductCard';
import { RowsSkeleton } from '../components/Skeletons';
import { Button, Chip, ErrorState, Field, Row, Sheet } from '../components/ui';

const CANCEL_REASONS = ['I changed my mind', 'I chose the wrong size', 'I found it cheaper', 'It takes too long', 'Something else'];
const PAID_BY = { COD: 'Cash on delivery', STRIPE: 'Card', RAZORPAY: 'Razorpay' };
const RETURN_NOTE = {
    REQUESTED: 'We have your request and will reply soon.', APPROVED: 'Approved. We will arrange the pickup.',
    REJECTED: 'We could not accept this one.', COMPLETED: 'All done.',
};

const CancelSheet = ({ open, onClose, onDone, id }) => {
    const [reason, setReason] = useState('');
    const [busy, setBusy] = useState(false);
    const send = async () => {
        setBusy(true);
        try {
            onDone(await cancelOrder(id, reason));
            toast.success('Your order is cancelled');
            onClose();
        } catch (error) {
            toast.error(handleAxiosError(error, "The order wasn't cancelled. Please try again."));
        } finally {
            setBusy(false);
        }
    };
    return (
        <Sheet open={open} onClose={onClose} title="Cancel this order?" footer={<div className="flex gap-3"><Button variant="quiet" onClick={onClose} className="flex-1">Keep it</Button><Button variant="danger" onClick={send} busy={busy} disabled={!reason} className="flex-1">Cancel order</Button></div>}>
            <p className="mb-3 font-medium">What made you change your mind?</p>
            <div className="flex flex-wrap gap-2">{CANCEL_REASONS.map((r) => <Chip key={r} active={reason === r} onClick={() => setReason(r)}>{r}</Chip>)}</div>
        </Sheet>
    );
};

const ReturnSheet = ({ open, onClose, onDone, id, days }) => {
    const [type, setType] = useState('RETURN');
    const [reason, setReason] = useState('');
    const [busy, setBusy] = useState(false);
    const send = async () => {
        setBusy(true);
        try {
            await createReturn(id, { type, reason: reason.trim() });
            toast.success('Request sent');
            onDone();
            onClose();
        } catch (error) {
            toast.error(handleAxiosError(error, "Your request didn't send. Please try again."));
        } finally {
            setBusy(false);
        }
    };
    return (
        <Sheet open={open} onClose={onClose} title="Return or exchange" footer={<Button onClick={send} busy={busy} disabled={reason.trim().length < 10} className="w-full">Send request</Button>}>
            <div className="flex gap-2"><Chip active={type === 'RETURN'} onClick={() => setType('RETURN')}>Return for a refund</Chip><Chip active={type === 'EXCHANGE'} onClick={() => setType('EXCHANGE')}>Exchange</Chip></div>
            <Field as="textarea" className="mt-5" label={type === 'RETURN' ? 'Which item, and what is wrong?' : 'Which item, and what size or colour do you want?'} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} placeholder={type === 'RETURN' ? 'The blue shirt is too tight at the shoulders' : 'The blue shirt, size L in place of M'} hint={`You can ask within ${days} days of delivery. Keep the tags on.`} />
        </Sheet>
    );
};

const OrderDetail = () => {
    const { id } = useParams();
    usePageTitle(`Order ${id.slice(0, 8).toUpperCase()}`);
    const ready = useSignedIn();
    const navigate = useNavigate();
    const { products, addToCart, store, loadCatalog } = useShop();
    const [sheet, setSheet] = useState('');
    const [busy, setBusy] = useState('');
    const load = useCallback(async () => {
        const [order, returns] = await Promise.all([fetchMyOrder(id), fetchMyReturns().catch(() => [])]);
        return { order, request: returns.find((r) => r.orderId === id) };
    }, [id]);
    const { data, error, reload, setData } = useLoad(load, ready);

    if (error) return <ErrorState message={error} onRetry={reload} />;
    if (!data) return <div className="page pt-6"><RowsSkeleton /></div>;
    const { order, request } = data;

    const canCancel = ['ORDER_PLACED', 'PACKING'].includes(order.status) && !order.payment;
    const daysSince = (Date.now() - new Date(order.deliveredAt || order.updatedAt)) / 86400000;
    const canReturn = order.status === 'DELIVERED' && daysSince <= store.returnDays && !['REQUESTED', 'APPROVED'].includes(request?.status);

    const buyAgain = async () => {
        setBusy('again');
        let added = 0;
        for (const item of order.items) {
            const product = products.find((p) => p.id === item.productId);
            if (product && product.stock !== 0 && await addToCart(product, item.size, 1)) added += 1;
        }
        setBusy('');
        if (added) navigate('/cart');
        else toast.info('These items are not on sale any more');
    };
    const invoice = async () => {
        setBusy('invoice');
        try { await downloadInvoice(order.id); } catch { toast.error("The invoice didn't download. Please try again."); }
        setBusy('');
    };

    return (
        <div className="page max-w-5xl pt-5 md:pt-10">
            <h2 className="display mb-8 hidden text-4xl md:block">Order {order.id.slice(0, 8).toUpperCase()}</h2>
            <div className="grid gap-9 md:grid-cols-[1fr_340px] md:gap-14">
                <div className="space-y-9">
                    <OrderTracker order={order} />
                    {order.trackingNumber && (
                        <div className="rounded-swatch bg-cloth p-4"><p className="font-semibold">{order.carrier || 'Courier'}</p><p className="price">Tracking number {order.trackingNumber}</p>{order.trackingUrl && <a href={order.trackingUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block font-semibold text-indigo-600 underline underline-offset-4">Track with the courier</a>}</div>
                    )}
                    {request && (
                        <div className="rounded-swatch bg-turmeric-50 p-4"><p className="font-semibold">{request.type === 'EXCHANGE' ? 'Exchange' : 'Return'} request, {shortDate(request.createdAt)}</p><p className="mt-1">{RETURN_NOTE[request.status]}</p>{request.adminNote && <p className="mt-1">Note from us: {request.adminNote}</p>}</div>
                    )}
                    <section>
                        <h3 className="text-xl font-semibold">Items</h3>
                        <ul className="divide-y divide-line">
                            {order.items.map((item) => (
                                <li key={item.id} className="flex gap-4 py-4">
                                    <Link to={`/product/${item.productId}`} className="h-24 w-[76px] shrink-0 overflow-hidden rounded-swatch bg-cloth"><ProductPhoto product={{ name: item.name, images: item.product?.images }} /></Link>
                                    <div className="flex-1"><Link to={`/product/${item.productId}`} className="line-clamp-2 font-medium hover:underline">{item.name}</Link><p className="text-[15px] text-muted">Size {item.size}, quantity {item.quantity}</p><p className="price mt-1 font-semibold">{money(item.price * item.quantity)}</p>{order.status === 'DELIVERED' && <Link to={`/product/${item.productId}#reviews`} className="mt-1 inline-block py-1 text-[15px] font-semibold text-indigo-600">Write a review</Link>}</div>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
                <div className="space-y-8">
                    <section><h3 className="mb-2 text-xl font-semibold">Deliver to</h3><AddressText address={order.address} /></section>
                    <section>
                        <h3 className="mb-2 text-xl font-semibold">Payment</h3>
                        <p className="mb-2">{PAID_BY[order.paymentMethod]}, {order.payment ? 'paid' : order.paymentMethod === 'COD' ? 'pay on delivery' : 'not paid'}</p>
                        <Totals coupon={order.couponCode} totals={{ subtotal: order.subtotal, discountAmount: order.discountAmount, shippingFee: order.shippingFee, taxAmount: order.taxAmount, pointsDiscount: Math.max(0, Math.round((order.subtotal - order.discountAmount + order.shippingFee + order.taxAmount - order.amount) * 100) / 100), total: order.amount }} />
                    </section>
                    <section className="divide-y divide-line border-y border-line">
                        <Row icon="bag" title={busy === 'again' ? 'Adding to your bag' : 'Buy again'} onClick={buyAgain} />
                        <Row icon="download" title={busy === 'invoice' ? 'Downloading' : 'Download invoice'} onClick={invoice} />
                        {canReturn && <Row icon="returns" title="Return or exchange" onClick={() => setSheet('return')} />}
                        <Row icon="help" title="Get help with this order" to="/contact" />
                        {canCancel && <Row icon="close" title="Cancel order" onClick={() => setSheet('cancel')} tone="text-madder-600 [&_svg]:text-madder-600" />}
                    </section>
                </div>
            </div>
            <CancelSheet open={sheet === 'cancel'} onClose={() => setSheet('')} id={order.id} onDone={(next) => { setData((d) => ({ ...d, order: { ...d.order, ...next, items: d.order.items } })); loadCatalog(); }} />
            <ReturnSheet open={sheet === 'return'} onClose={() => setSheet('')} id={order.id} days={store.returnDays} onDone={reload} />
        </div>
    );
};

export default OrderDetail;
