import { useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAdmin, usePageTitle } from '../context';
import { api } from '../lib/apiClient';
import { count, dateTime, money } from '../lib/format';
import { useLoad } from '../lib/useLoad';
import { DayBars, Loaded, OrderStatus, Stat, Thumb } from '../components/bits';
import Icon from '../components/Icon';
import { Button, Panel } from '../components/ui';

const Todo = ({ icon, text, to }) => (
    <Link to={to} className="flex min-h-14 items-center gap-3 border-b border-line py-2 font-medium last:border-0 hover:text-indigo-600"><Icon name={icon} className="h-6 w-6 text-indigo-600" /><span className="flex-1">{text}</span><Icon name="next" className="h-4 w-4 text-muted" /></Link>
);

const load = async () => {
    const quiet = (request) => request.catch(() => null);
    const [summary, returns, questions] = await Promise.all([
        api.get('/api/dashboard/summary'),
        quiet(api.get('/api/returns/admin/list')),
        quiet(api.get('/api/questions/admin/list')),
    ]);
    return {
        ...summary.data.data,
        openReturns: (returns?.data.data.returnRequests || []).filter((r) => r.status === 'REQUESTED').length,
        openQuestions: (questions?.data.data.questions || []).filter((q) => !q.answer).length,
    };
};

const Home = () => {
    usePageTitle('Home');
    const { user } = useAdmin();
    const navigate = useNavigate();
    const state = useLoad(useCallback(load, []));
    const hour = new Date().getHours();

    return (
        <Loaded state={state}>
            {(d) => {
                const todos = [
                    d.pendingOrders > 0 && { icon: 'box', text: `${count(d.pendingOrders, 'order')} to send out or deliver`, to: '/orders' },
                    d.openReturns > 0 && { icon: 'returns', text: `${count(d.openReturns, 'return')} to answer`, to: '/returns' },
                    d.openQuestions > 0 && { icon: 'chat', text: `${count(d.openQuestions, 'question')} to answer`, to: '/questions' },
                    d.lowStockCount > 0 && { icon: 'layers', text: `${count(d.lowStockCount, 'product')} running low`, to: '/stock?show=low' },
                ].filter(Boolean);
                return (
                    <div className="space-y-5">
                        <p className="display text-2xl lg:hidden">{hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'}, {user.name.split(' ')[0]}</p>
                        {d.totalProducts === 0 && <Panel title="Start with your first product"><p className="mb-4">Your store is ready, but there is nothing to buy yet. Add a product with a photo, price and sizes.</p><Button to="/products/new">Add a product</Button></Panel>}
                        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.4fr_1fr]">
                            <Panel title="Sales, last 7 days"><DayBars data={d.revenueLast7Days.map((r) => ({ date: r.date, value: r.revenue }))} label="Total for the week" /></Panel>
                            <Panel title="To do">{todos.length ? todos.map((t) => <Todo key={t.to} {...t} />) : <p className="flex items-center gap-2 text-leaf-700"><Icon name="check" className="h-5 w-5" /> All caught up</p>}</Panel>
                        </div>
                        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                            <Stat label="All sales" value={money(Math.round(d.totalRevenue))} /><Stat label="Orders" value={d.totalOrders} /><Stat label="Customers" value={d.totalCustomers} /><Stat label="Products" value={d.totalProducts} />
                        </div>
                        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.4fr_1fr]">
                            <Panel title="Latest orders" action={<Link to="/orders" className="py-1 font-semibold text-indigo-600">See all</Link>}>
                                {d.recentOrders.length === 0 ? <p className="text-muted">No orders yet.</p> : (
                                    <ul className="divide-y divide-line">{d.recentOrders.map((o) => <li key={o.id}><button type="button" onClick={() => navigate(`/orders/${o.id}`)} className="flex w-full items-center gap-3 py-3 text-left"><span className="min-w-0 flex-1"><span className="block truncate font-medium">{o.customerName || o.customerEmail}</span><span className="text-sm text-muted">{dateTime(o.createdAt)}</span></span><OrderStatus status={o.status} /><span className="price w-20 text-right font-semibold">{money(o.amount)}</span></button></li>)}</ul>
                                )}
                            </Panel>
                            <Panel title="Best sellers">
                                {d.topProducts.length === 0 ? <p className="text-muted">Your best sellers show up after the first orders.</p> : <ul className="space-y-3">{d.topProducts.map((t) => <li key={t.product.id} className="flex items-center gap-3"><Thumb src={t.product.images?.[0]} /><span className="min-w-0 flex-1 truncate">{t.product.name}</span><span className="price text-muted">{t.quantitySold} sold</span></li>)}</ul>}
                            </Panel>
                        </div>
                    </div>
                );
            }}
        </Loaded>
    );
};

export default Home;
