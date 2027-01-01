import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAction, useAdmin, usePageTitle } from '../context';
import { api } from '../lib/apiClient';
import { downloadBlob } from '../lib/downloadBlob';
import { dateTime, money, orderNo } from '../lib/format';
import { fetchOrders, lastOrders } from '../lib/orderList';
import { NEXT_STEP, PAID_BY, STATUSES, statusLabel } from '../lib/orders';
import { useLoad } from '../lib/useLoad';
import { Loaded, OrderStatus, Thumb } from '../components/bits';
import Icon from '../components/Icon';
import { Button, Empty, Field, Panel, Sheet } from '../components/ui';

const Steps = ({ status }) => {
    const steps = STATUSES.slice(0, 5);
    const at = steps.findIndex((s) => s.value === status);
    return (
        <ol className="flex" aria-label={`Status: ${statusLabel(status)}`}>
            {steps.map((s, i) => (
                <li key={s.value} className="relative flex-1 text-center">
                    {i > 0 && <span className={`absolute right-1/2 top-3 h-0.5 w-full ${i <= at ? 'bg-leaf-600' : 'bg-line'}`} />}
                    <span className={`relative z-10 mx-auto grid h-6 w-6 place-items-center rounded-full ${i <= at ? 'bg-leaf-600 text-white' : 'border-2 border-line bg-white'}`}>{i <= at && <Icon name="check" className="h-3.5 w-3.5" />}</span>
                    <span className={`mt-1 block px-0.5 text-[13px] leading-tight ${i === at ? 'font-semibold' : 'text-muted'}`}>{s.label}</span>
                </li>
            ))}
        </ol>
    );
};

const Detail = ({ order, reload }) => {
    const { confirm } = useAdmin();
    const [run, busy] = useAction();
    const [sheet, setSheet] = useState('');
    const [tracking, setTracking] = useState({ carrier: order.carrier || '', trackingNumber: order.trackingNumber || '', trackingUrl: order.trackingUrl || '' });
    useEffect(() => { setTracking({ carrier: order.carrier || '', trackingNumber: order.trackingNumber || '', trackingUrl: order.trackingUrl || '' }); }, [order]);

    const a = order.address || {};
    const phone = (a.phone || '').replace(/[^\d+]/g, '');
    const whatsapp = phone.replace(/\D/g, '').replace(/^(\d{10})$/, '91$1');
    const next = NEXT_STEP[order.status];
    const closed = order.status === 'CANCELLED';
    const pointsOff = Math.max(0, Math.round((order.subtotal - order.discountAmount + order.shippingFee + order.taxAmount - order.amount) * 100) / 100);

    const setStatus = async (status) => {
        if (status === 'CANCELLED' && !await confirm({ title: 'Cancel this order?', text: `The items go back into stock. ${order.payment ? 'The customer has paid, so you will need to send the money back yourself.' : ''} This can't be undone.`, yes: 'Cancel order', no: 'Keep it' })) return;
        const ok = await run(() => api.post('/api/orders/admin/status', { orderId: order.id, status }), { done: `Order is now: ${statusLabel(status).toLowerCase()}`, key: 'status' });
        if (ok) { setSheet(''); await reload(); }
    };
    const saveTracking = async (e) => {
        e.preventDefault();
        const url = tracking.trackingUrl.trim();
        const ok = await run(() => api.post('/api/orders/admin/tracking', { orderId: order.id, ...tracking, trackingUrl: url && !/^https?:/.test(url) ? `https://${url}` : url }), { done: 'Tracking saved', key: 'tracking' });
        if (ok) { setSheet(''); await reload(); }
    };
    const invoice = () => run(async () => downloadBlob((await api.get(`/api/orders/admin/${order.id}/invoice`, { responseType: 'blob' })).data, `invoice-${orderNo(order.id)}.pdf`), { failed: "The invoice didn't download. Please try again.", key: 'invoice' });

    return (
        <div className="space-y-5 lg:grid lg:grid-cols-[1.5fr_1fr] lg:items-start lg:gap-5 lg:space-y-0">
            <div className="space-y-5">
                <Panel>
                    <div className="mb-4 flex items-center justify-between gap-3"><span className="text-muted">{dateTime(order.createdAt)}</span><OrderStatus status={order.status} /></div>
                    {closed ? <p className="text-muted">{order.cancelReason ? `Reason: ${order.cancelReason}` : 'This order was cancelled and its items are back in stock.'}</p> : <Steps status={order.status} />}
                    {!closed && (
                        <div className="mt-5 flex gap-3">
                            {next && <Button className="flex-1" busy={busy === 'status'} onClick={() => setStatus(next.to)}>{next.label}</Button>}
                            <Button variant="quiet" onClick={() => setSheet('status')} className={next ? '' : 'flex-1'}>Change</Button>
                        </div>
                    )}
                </Panel>
                <Panel title="Items">
                    <ul className="divide-y divide-line">
                        {order.items.map((i) => <li key={i.id} className="flex items-center gap-3 py-3 first:pt-0"><Thumb src={i.product?.images?.[0]} className="h-20 w-16" /><div className="min-w-0 flex-1"><p className="font-medium">{i.name}</p><p>Size <b className="font-semibold">{i.size}</b>, quantity <b className="font-semibold">{i.quantity}</b></p></div><span className="price font-semibold">{money(i.price * i.quantity)}</span></li>)}
                    </ul>
                    <dl className="price space-y-1 border-t border-line pt-3">
                        {[['Items', order.subtotal], order.discountAmount > 0 && [`Coupon ${order.couponCode || ''}`, -order.discountAmount], ['Delivery', order.shippingFee], ['Tax', order.taxAmount], pointsOff > 0 && ['Points', -pointsOff]].filter(Boolean).map(([k, v]) => <div key={k} className="flex justify-between"><dt className="text-muted">{k}</dt><dd>{v < 0 ? `- ${money(-v)}` : money(v)}</dd></div>)}
                        <div className="flex justify-between pt-1 text-lg font-bold"><dt>Total</dt><dd>{money(order.amount)}</dd></div>
                    </dl>
                </Panel>
            </div>
            <div className="space-y-5">
                <Panel title="Deliver to" action={<button type="button" className="py-1 font-semibold text-indigo-600" onClick={() => run(() => navigator.clipboard.writeText(`${a.firstName} ${a.lastName}\n${a.street}\n${a.city}, ${a.state} ${a.zipcode}\n${a.phone}`), { done: 'Address copied', failed: "Couldn't copy it" })}>Copy</button>}>
                    <address className="not-italic"><p className="font-semibold">{a.firstName} {a.lastName}</p><p>{a.street}</p><p>{a.city}, {a.state} {a.zipcode}</p><p className="price">{a.phone}</p><p className="break-all text-muted">{a.email || order.user?.email}</p></address>
                    {phone && <div className="mt-4 grid grid-cols-2 gap-3"><a href={`tel:${phone}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-cloth font-semibold"><Icon name="phone" className="h-5 w-5" /> Call</a><a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-cloth font-semibold"><Icon name="chat" className="h-5 w-5" /> WhatsApp</a></div>}
                </Panel>
                <Panel title="Payment and delivery">
                    <p>{PAID_BY[order.paymentMethod]}: <b className="font-semibold">{order.payment ? 'paid' : order.paymentMethod === 'COD' && !closed ? `collect ${money(order.amount)}` : 'not paid'}</b></p>
                    <p>{order.deliveryMethod === 'EXPRESS' ? 'Express delivery' : 'Standard delivery'}</p>
                    {order.trackingNumber && <p className="mt-2 rounded-swatch bg-cloth p-3">{order.carrier} <b className="price font-semibold">{order.trackingNumber}</b></p>}
                    <div className="mt-4 grid grid-cols-2 gap-3">{!closed && <Button variant="secondary" className="!px-2" onClick={() => setSheet('tracking')}>{order.trackingNumber ? 'Edit tracking' : 'Add tracking'}</Button>}<Button variant="quiet" className="!px-2" busy={busy === 'invoice'} onClick={invoice}>Invoice</Button></div>
                </Panel>
            </div>
            <Sheet open={sheet === 'status'} onClose={() => setSheet('')} title="Change status">
                <div className="-my-3">{STATUSES.map((s) => <button key={s.value} type="button" disabled={Boolean(busy)} onClick={() => (s.value === order.status ? setSheet('') : setStatus(s.value))} className={`flex min-h-14 w-full items-center justify-between border-b border-line text-left last:border-0 ${s.value === order.status ? 'font-semibold text-indigo-600' : s.value === 'CANCELLED' ? 'text-madder-600' : ''}`}>{s.value === 'CANCELLED' ? 'Cancel order' : s.label}{s.value === order.status && <Icon name="check" className="h-5 w-5" />}</button>)}</div>
            </Sheet>
            <Sheet open={sheet === 'tracking'} onClose={() => setSheet('')} title="Courier tracking">
                <form onSubmit={saveTracking} className="space-y-4">
                    <Field label="Courier" value={tracking.carrier} onChange={(e) => setTracking({ ...tracking, carrier: e.target.value })} placeholder="Delhivery, DTDC, India Post" maxLength={60} />
                    <Field label="Tracking number" value={tracking.trackingNumber} onChange={(e) => setTracking({ ...tracking, trackingNumber: e.target.value })} maxLength={80} />
                    <Field label="Tracking link (optional)" inputMode="url" value={tracking.trackingUrl} onChange={(e) => setTracking({ ...tracking, trackingUrl: e.target.value })} hint="The customer sees this on their order page" />
                    <Button type="submit" busy={busy === 'tracking'} className="w-full">Save tracking</Button>
                </form>
            </Sheet>
        </div>
    );
};

const OrderDetail = () => {
    const { id } = useParams();
    usePageTitle(`Order ${orderNo(id)}`);
    const state = useLoad(fetchOrders);
    const orders = state.data || lastOrders();
    const order = orders?.find((o) => o.id === id);
    if (order) return <Detail order={order} reload={state.reload} />;
    return <Loaded state={state}>{() => <Empty icon="box" title="Order not found" action={<Button to="/orders">All orders</Button>} />}</Loaded>;
};

export default OrderDetail;
