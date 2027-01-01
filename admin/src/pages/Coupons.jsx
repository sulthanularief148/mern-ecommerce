import { useCallback, useState } from 'react';
import { useAction, useAdmin, usePageTitle } from '../context';
import { api } from '../lib/apiClient';
import { shortDate } from '../lib/dates';
import { money } from '../lib/format';
import { useLoad } from '../lib/useLoad';
import { Loaded, Tag } from '../components/bits';
import { Button, Chip, Empty, Field, IconButton, Sheet, Switch } from '../components/ui';

const BLANK = { code: '', type: 'PERCENT', value: '', minOrderAmount: '', maxDiscount: '', usageLimit: '', expiresAt: '' };
const isOver = (c) => (c.expiresAt && new Date(c.expiresAt) < new Date()) || (c.usageLimit && c.timesUsed >= c.usageLimit);

const Coupons = () => {
    usePageTitle('Coupons');
    const { confirm } = useAdmin();
    const [run, busy] = useAction();
    const [form, setForm] = useState(null);
    const state = useLoad(useCallback(async () => (await api.get('/api/coupons/admin/list')).data.data.coupons, []));
    const bind = (key) => ({ value: form?.[key] ?? '', onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

    const save = async (e) => {
        e.preventDefault();
        const payload = { code: form.code.trim().toUpperCase(), type: form.type, value: Number(form.value) };
        for (const k of ['minOrderAmount', 'maxDiscount', 'usageLimit']) if (form[k]) payload[k] = Number(form[k]);
        // The last day counts in full.
        if (form.expiresAt) payload.expiresAt = new Date(`${form.expiresAt}T23:59:59`).toISOString();
        if (await run(() => api.post('/api/coupons/admin', payload), { done: `${payload.code} is ready to use` })) { setForm(null); state.reload(); }
    };
    const toggle = async (c, active) => { if (await run(() => api.patch(`/api/coupons/admin/${c.id}`, { active }), { done: active ? 'Coupon is on' : 'Coupon is off', key: c.id })) state.reload(); };
    const remove = async (c) => { if (await confirm({ title: `Delete ${c.code}?`, text: "Shoppers can't use it any more. To stop it for a while, switch it off.", no: 'Keep it' }) && await run(() => api.delete(`/api/coupons/admin/${c.id}`), { done: 'Coupon deleted' })) state.reload(); };

    return (
        <>
            <Button className="mb-4 w-full md:w-auto" onClick={() => setForm(BLANK)}>New coupon</Button>
            <Loaded state={state}>
                {(coupons) => (coupons.length === 0 ? <Empty icon="ticket" title="No coupons yet">Make a code like WELCOME10 and share it with your customers.</Empty> : (
                    <ul className="grid gap-4 md:grid-cols-2">
                        {coupons.map((c) => (
                            <li key={c.id} className="rounded-lg border border-line bg-white p-4">
                                <div className="flex items-start gap-2"><div className="min-w-0 flex-1"><p className="truncate text-xl font-bold">{c.code}</p><p>{c.type === 'PERCENT' ? `${c.value}% off` : `${money(c.value)} off`}{c.maxDiscount ? `, up to ${money(c.maxDiscount)}` : ''}{c.minOrderAmount > 0 ? ` on orders over ${money(c.minOrderAmount)}` : ''}</p></div><IconButton icon="trash" label={`Delete ${c.code}`} onClick={() => remove(c)} className="-mr-2 -mt-2 !text-muted" /></div>
                                <p className="price mt-1 text-[15px] text-muted">Used {c.timesUsed}{c.usageLimit ? ` of ${c.usageLimit}` : ''} times{c.expiresAt ? `, ends ${shortDate(c.expiresAt)}` : ''}</p>
                                <div className="mt-2 border-t border-line pt-1">{isOver(c) ? <p className="py-2"><Tag tone="off">Finished</Tag></p> : <Switch checked={c.active} onChange={(v) => toggle(c, v)} label={c.active ? 'On' : 'Off'} disabled={busy === c.id} />}</div>
                            </li>
                        ))}
                    </ul>
                ))}
            </Loaded>
            <Sheet open={Boolean(form)} onClose={() => setForm(null)} title="New coupon">
                <form onSubmit={save} className="space-y-4">
                    <Field label="Code" required minLength={3} maxLength={40} autoCapitalize="characters" placeholder="WELCOME10" {...bind('code')} />
                    <div className="flex gap-2"><Chip active={form?.type === 'PERCENT'} onClick={() => setForm({ ...form, type: 'PERCENT' })}>Percent off</Chip><Chip active={form?.type === 'FLAT'} onClick={() => setForm({ ...form, type: 'FLAT' })}>Rupees off</Chip></div>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label={form?.type === 'FLAT' ? 'Rupees off' : 'Percent off'} type="number" required min="1" max={form?.type === 'PERCENT' ? 100 : undefined} {...bind('value')} />
                        <Field label="Smallest order (₹)" type="number" min="0" {...bind('minOrderAmount')} />
                        {form?.type === 'PERCENT' && <Field label="Most off (₹)" type="number" min="1" {...bind('maxDiscount')} />}
                        <Field label="How many uses" type="number" min="1" {...bind('usageLimit')} />
                    </div>
                    <Field label="Last day" type="date" min={new Date().toISOString().slice(0, 10)} {...bind('expiresAt')} hint="Leave empty boxes for no limit" />
                    <Button type="submit" busy={busy === 'busy'} className="w-full">Create coupon</Button>
                </form>
            </Sheet>
        </>
    );
};

export default Coupons;
