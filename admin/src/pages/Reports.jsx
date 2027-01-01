import { useCallback, useState } from 'react';
import { usePageTitle } from '../context';
import { api } from '../lib/apiClient';
import { count, money } from '../lib/format';
import { PAID_BY } from '../lib/orders';
import { useLoad } from '../lib/useLoad';
import { Bars, DayBars, Loaded, Stat, Thumb } from '../components/bits';
import { Chip, Empty, Panel, Tabs } from '../components/ui';

// The server leaves out days without sales; a chart needs every day.
function everyDay(rows, days, pick) {
    const found = new Map(rows.map((r) => [r.date, pick(r)]));
    return Array.from({ length: days }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (days - 1 - i));
        const date = d.toISOString().slice(0, 10);
        return { date, value: found.get(date) || 0 };
    });
}

const get = (path, params) => async () => (await api.get(path, { params })).data.data;

const Sales = () => {
    const [days, setDays] = useState(30);
    const load = useCallback(() => get('/api/reports/sales', { days })(), [days]);
    return (
        <Loaded state={useLoad(load)}>
            {(d) => {
                const orders = d.byDay.reduce((n, r) => n + r.orders, 0);
                const total = d.byDay.reduce((n, r) => n + r.revenue, 0);
                return (
                    <div className="space-y-5">
                        <div className="flex gap-2">{[7, 30, 90].map((n) => <Chip key={n} active={days === n} onClick={() => setDays(n)}>{n} days</Chip>)}</div>
                        <Panel title="Sales per day"><DayBars data={everyDay(d.byDay, days, (r) => r.revenue)} label={`Last ${days} days, ${count(orders, 'order')}${orders ? `, ${money(Math.round(total / orders))} each on average` : ''}`} /></Panel>
                        <h2 className="text-lg font-semibold">Since you opened</h2>
                        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><Stat label="Sales" value={money(Math.round(d.totalRevenue))} /><Stat label="Orders" value={d.totalOrders} /><Stat label="Coupon discounts" value={money(Math.round(d.totalDiscounts))} /><Stat label="Tax collected" value={money(Math.round(d.totalTax))} /></div>
                        {d.totalOrders > 0 && <div className="grid grid-cols-1 gap-5 lg:grid-cols-2"><Panel title="How people pay"><Bars items={d.byPaymentMethod.map((r) => ({ label: PAID_BY[r.method], value: r.revenue, note: count(r.orders, 'order') }))} /></Panel><Panel title="Delivery"><Bars items={d.byDeliveryMethod.map((r) => ({ label: r.method === 'EXPRESS' ? 'Express' : 'Standard', value: r.revenue, note: count(r.orders, 'order') }))} /></Panel></div>}
                    </div>
                );
            }}
        </Loaded>
    );
};

const Products = () => (
    <Loaded state={useLoad(useCallback(get('/api/reports/products'), []))}>
        {(d) => (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start">
                <Panel title="Best sellers">{d.topSelling.length === 0 ? <Empty icon="chart" title="No sales yet" /> : <ul className="divide-y divide-line">{d.topSelling.map((t) => <li key={t.product.id} className="flex items-center gap-3 py-3"><Thumb src={t.product.images?.[0]} /><span className="min-w-0 flex-1 truncate font-medium">{t.product.name}</span><span className="price text-right"><b className="font-semibold">{money(t.revenue)}</b><span className="block text-sm text-muted">{t.quantitySold} sold</span></span></li>)}</ul>}</Panel>
                <div className="space-y-5"><div className="grid grid-cols-2 gap-3"><Stat label="Products" value={d.totalProducts} /><Stat label="Never sold" value={d.productsWithNoSales} /></div><Panel title="Products in each category"><Bars items={d.byCategory.map((c) => ({ label: c.category, value: c.productCount, note: `${c.totalStock} pieces in stock` }))} format={(n) => n} /></Panel></div>
            </div>
        )}
    </Loaded>
);

const Customers = () => (
    <Loaded state={useLoad(useCallback(get('/api/reports/customers', { days: 30 }), []))}>
        {(d) => (
            <div className="space-y-5">
                <div className="grid grid-cols-2 gap-3"><Stat label="Customers" value={d.totalCustomers} /><Stat label="Ordered again" value={d.repeatCustomers} /></div>
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start"><Panel title="New customers per day"><DayBars data={everyDay(d.newCustomersByDay, 30, (r) => r.count)} format={(n) => n} label="New in the last 30 days" /></Panel><Panel title="Who buys the most">{d.topSpenders.length === 0 ? <p className="text-muted">No orders yet.</p> : <Bars items={d.topSpenders.map((t) => ({ label: t.customer.name, value: t.totalSpend, note: count(t.orderCount, 'order') }))} />}</Panel></div>
            </div>
        )}
    </Loaded>
);

const StockReport = () => (
    <Loaded state={useLoad(useCallback(get('/api/reports/inventory'), []))}>
        {(d) => (
            <div className="space-y-5">
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><Stat label="Stock is worth" value={money(Math.round(d.totalStockValue))} note="At selling price" /><Stat label="Pieces" value={d.totalUnits.toLocaleString('en-IN')} /><Stat label="Running low" value={d.lowStockCount} /><Stat label="Sold out" value={d.outOfStockCount} /></div>
                {d.byCategory.length > 0 && <Panel title="Pieces in each category"><Bars items={d.byCategory.map((c) => ({ label: c.category, value: c.units, note: count(c.productCount, 'product') }))} format={(n) => n.toLocaleString('en-IN')} /></Panel>}
            </div>
        )}
    </Loaded>
);

const TABS = { sales: ['Sales', Sales], products: ['Products', Products], customers: ['Customers', Customers], stock: ['Stock', StockReport] };

const Reports = () => {
    usePageTitle('Reports');
    const [tab, setTab] = useState('sales');
    const Shown = TABS[tab][1];
    return <><Tabs value={tab} onChange={setTab} tabs={Object.entries(TABS).map(([value, [label]]) => ({ value, label }))} /><Shown /></>;
};

export default Reports;
