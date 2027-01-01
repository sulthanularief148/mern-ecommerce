import { useCallback, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAction, usePageTitle } from '../context';
import { api } from '../lib/apiClient';
import { shortDate } from '../lib/dates';
import { money, orderNo } from '../lib/format';
import { useLoad } from '../lib/useLoad';
import { Loaded, OrderStatus, Stat } from '../components/bits';
import { Button, Chip, Field, Panel, Sheet } from '../components/ui';

const REASONS = { order_earned: 'From an order', order_redeemed: 'Spent on an order', order_cancelled_refund: 'Back from a cancelled order', referral_signup_bonus: 'Welcome bonus', referral_bonus: 'A friend ordered', admin_adjustment: 'Changed by you' };

const CustomerDetail = () => {
    usePageTitle('Customer');
    const { id } = useParams();
    const navigate = useNavigate();
    const [run, busy] = useAction();
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState({ way: 1, points: '', reason: '' });
    const state = useLoad(useCallback(async () => {
        const [customer, loyalty] = await Promise.all([api.get(`/api/customers/${id}`), api.get(`/api/loyalty/admin/${id}`)]);
        return { ...customer.data.data.customer, ...loyalty.data.data };
    }, [id]));
    const save = async () => {
        const points = form.way * Number(form.points);
        if (await run(() => api.post('/api/loyalty/admin/adjust', { userId: id, points, reason: form.reason.trim() || undefined }), { done: 'Points changed' })) { setOpen(false); setForm({ way: 1, points: '', reason: '' }); state.reload(); }
    };
    return (
        <Loaded state={state}>
            {(c) => (
                <div className="space-y-5">
                    <div><h2 className="text-2xl font-bold">{c.name}</h2><a href={`mailto:${c.email}`} className="break-all text-indigo-600 underline underline-offset-4">{c.email}</a><p className="text-muted">Joined {shortDate(c.createdAt)}</p></div>
                    <div className="grid grid-cols-3 gap-3"><Stat label="Spent" value={money(Math.round(c.totalSpend))} /><Stat label="Orders" value={c.orders.length} /><Stat label="Points" value={c.balance} /></div>
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start">
                        <Panel title="Orders">{c.orders.length === 0 ? <p className="text-muted">No orders yet.</p> : <ul className="divide-y divide-line">{c.orders.map((o) => <li key={o.id}><button type="button" onClick={() => navigate(`/orders/${o.id}`)} className="flex w-full items-center gap-3 py-3 text-left"><span className="flex-1"><b className="block font-medium">{orderNo(o.id)}</b><span className="text-sm text-muted">{shortDate(o.createdAt)}</span></span><OrderStatus status={o.status} /><span className="price font-semibold">{money(o.amount)}</span></button></li>)}</ul>}</Panel>
                        <Panel title="Points" action={<Button size="sm" variant="quiet" onClick={() => setOpen(true)}>Change</Button>}>{c.ledger.length === 0 ? <p className="text-muted">No points yet.</p> : <ul className="divide-y divide-line">{c.ledger.slice(0, 20).map((l) => <li key={l.id} className="flex justify-between gap-3 py-2.5"><span>{REASONS[l.reason] || l.reason}<span className="block text-sm text-muted">{shortDate(l.createdAt)}</span></span><span className={`price font-semibold ${l.points > 0 ? 'text-leaf-700' : ''}`}>{l.points > 0 ? '+' : ''}{l.points}</span></li>)}</ul>}</Panel>
                    </div>
                    <Sheet open={open} onClose={() => setOpen(false)} title="Change points" footer={<Button className="w-full" onClick={save} busy={Boolean(busy)} disabled={!(Number(form.points) > 0)}>Save</Button>}>
                        <div className="flex gap-2"><Chip active={form.way === 1} onClick={() => setForm({ ...form, way: 1 })}>Give points</Chip><Chip active={form.way === -1} onClick={() => setForm({ ...form, way: -1 })}>Take points</Chip></div>
                        <Field label="How many" type="number" inputMode="numeric" min="1" value={form.points} onChange={(e) => setForm({ ...form, points: e.target.value })} className="mt-4" />
                        <Field label="Reason (optional)" value={form.reason} maxLength={40} onChange={(e) => setForm({ ...form, reason: e.target.value })} className="mt-4" />
                    </Sheet>
                </div>
            )}
        </Loaded>
    );
};

export default CustomerDetail;
