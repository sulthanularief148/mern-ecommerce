import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { usePageTitle } from '../context';
import { count, dateTime, money, orderNo } from '../lib/format';
import { fetchOrders } from '../lib/orderList';
import { PAID_BY } from '../lib/orders';
import { useLoad } from '../lib/useLoad';
import { Loaded, OrderStatus, Tag, Thumb } from '../components/bits';
import Table from '../components/Table';
import { Button, Empty, SearchBox, Tabs } from '../components/ui';

const GROUPS = {
    open: { label: 'To do', has: (o) => !['DELIVERED', 'CANCELLED'].includes(o.status) },
    new: { label: 'New', has: (o) => o.status === 'ORDER_PLACED' },
    way: { label: 'On the way', has: (o) => ['SHIPPED', 'OUT_FOR_DELIVERY'].includes(o.status) },
    done: { label: 'Delivered', has: (o) => o.status === 'DELIVERED' },
    off: { label: 'Cancelled', has: (o) => o.status === 'CANCELLED' },
    all: { label: 'All', has: () => true },
};

const who = (o) => `${o.address?.firstName || ''} ${o.address?.lastName || ''}`.trim() || o.user?.name || o.user?.email;
const pieces = (o) => o.items.reduce((n, i) => n + i.quantity, 0);
const Paid = ({ o }) => (o.payment ? <Tag tone="good">Paid</Tag> : <Tag tone="off">{o.paymentMethod === 'COD' ? 'Cash on delivery' : 'Not paid'}</Tag>);

const List = ({ orders }) => {
    const navigate = useNavigate();
    const [params, setParams] = useSearchParams();
    const [text, setText] = useState('');
    const [limit, setLimit] = useState(40);
    const tab = GROUPS[params.get('show')] ? params.get('show') : 'open';

    const rows = useMemo(() => {
        const q = text.trim().toLowerCase();
        if (!q) return orders.filter(GROUPS[tab].has);
        // Searching looks through every order, whatever tab is open.
        return orders.filter((o) => [o.id, who(o), o.user?.email, o.address?.phone, o.address?.city, o.trackingNumber, ...o.items.map((i) => i.name)].filter(Boolean).join(' ').toLowerCase().includes(q));
    }, [orders, tab, text]);

    return (
        <>
            <div className="mb-3 flex"><SearchBox value={text} onChange={setText} placeholder="Name, phone, order number or product" /></div>
            {!text && <Tabs value={tab} onChange={(v) => { setParams({ show: v }, { replace: true }); setLimit(40); }} tabs={Object.entries(GROUPS).map(([value, g]) => ({ value, label: g.label, count: orders.filter(g.has).length }))} />}
            <Table
                rows={rows.slice(0, limit)} onOpen={(o) => navigate(`/orders/${o.id}`)}
                empty={<Empty icon="box" title={text ? 'No order matches' : orders.length ? 'Nothing here' : 'No orders yet'}>{text ? 'Try part of the name or phone number.' : orders.length ? 'Orders move here as you update them.' : 'New orders will show up here.'}</Empty>}
                card={(o) => (
                    <span className="flex gap-3">
                        <Thumb src={o.items[0]?.product?.images?.[0]} className="h-[68px] w-[54px]" />
                        <span className="min-w-0 flex-1">
                            <span className="flex items-baseline justify-between gap-2"><b className="truncate font-semibold">{who(o)}</b><b className="price font-semibold">{money(o.amount)}</b></span>
                            <span className="block truncate text-[15px] text-muted">{count(pieces(o), 'item')}, {o.address?.city}, {dateTime(o.createdAt)}</span>
                            <span className="mt-1.5 flex flex-wrap gap-1.5"><OrderStatus status={o.status} /><Paid o={o} />{o.deliveryMethod === 'EXPRESS' && <Tag tone="bad">Express</Tag>}</span>
                        </span>
                    </span>
                )}
                columns={[
                    { title: 'Order', render: (o) => <span className="flex items-center gap-3"><Thumb src={o.items[0]?.product?.images?.[0]} /><span><b className="block font-semibold">{orderNo(o.id)}</b><span className="text-sm text-muted">{dateTime(o.createdAt)}</span></span></span> },
                    { title: 'Customer', render: (o) => <>{who(o)}<span className="block text-sm text-muted">{o.address?.city}</span></> },
                    { title: 'Items', render: pieces },
                    { title: 'Payment', render: (o) => <><Paid o={o} />{(o.payment || o.paymentMethod !== 'COD') && <span className="block text-sm text-muted">{PAID_BY[o.paymentMethod]}</span>}</> },
                    { title: 'Status', render: (o) => <span className="flex flex-wrap gap-1.5"><OrderStatus status={o.status} />{o.deliveryMethod === 'EXPRESS' && <Tag tone="bad">Express</Tag>}</span> },
                    { title: 'Total', align: 'right', render: (o) => <b className="font-semibold">{money(o.amount)}</b> },
                ]}
            />
            {rows.length > limit && <div className="mt-5 text-center"><Button variant="secondary" onClick={() => setLimit((n) => n + 40)}>Show more</Button></div>}
        </>
    );
};

const Orders = () => {
    usePageTitle('Orders');
    return <Loaded state={useLoad(fetchOrders)}>{(orders) => <List orders={orders} />}</Loaded>;
};

export default Orders;
