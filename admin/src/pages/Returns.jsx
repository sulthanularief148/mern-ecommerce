import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAction, usePageTitle } from '../context';
import { api } from '../lib/apiClient';
import { dateTime, money, orderNo } from '../lib/format';
import { useLoad } from '../lib/useLoad';
import { Loaded, Tag } from '../components/bits';
import { Button, Empty, Field, Sheet, Tabs } from '../components/ui';

const STATUS = { REQUESTED: ['New', 'wait'], APPROVED: ['Approved', 'plain'], REJECTED: ['Turned down', 'bad'], COMPLETED: ['Done', 'good'] };
const ACTIONS = {
    APPROVED: { title: 'Approve this request?', yes: 'Approve', done: 'Approved', hint: 'For example when the courier will pick it up' },
    REJECTED: { title: 'Turn this request down?', yes: 'Turn down', done: 'Turned down', hint: 'Tell the customer why' },
    COMPLETED: { title: 'Mark as done?', yes: 'Mark as done', done: 'Marked as done', hint: 'For example how the refund was sent' },
};

const Returns = () => {
    usePageTitle('Returns');
    const navigate = useNavigate();
    const [run, busy] = useAction();
    const [show, setShow] = useState('open');
    const [acting, setActing] = useState(null); // { request, status }
    const [note, setNote] = useState('');
    const state = useLoad(useCallback(async () => (await api.get('/api/returns/admin/list')).data.data.returnRequests, []));

    const act = (request, status) => { setNote(request.adminNote || ''); setActing({ request, status }); };
    const save = async () => {
        if (await run(() => api.patch(`/api/returns/admin/${acting.request.id}`, { status: acting.status, adminNote: note.trim() }), { done: ACTIONS[acting.status].done })) { setActing(null); state.reload(); }
    };

    return (
        <Loaded state={state}>
            {(all) => {
                const open = all.filter((r) => ['REQUESTED', 'APPROVED'].includes(r.status));
                const rows = show === 'open' ? open : all.filter((r) => !open.includes(r));
                return (
                    <>
                        <Tabs value={show} onChange={setShow} tabs={[{ value: 'open', label: 'Open', count: open.length }, { value: 'closed', label: 'Closed', count: all.length - open.length }]} />
                        {rows.length === 0 ? <Empty icon="returns" title={show === 'open' ? 'No open requests' : 'Nothing closed yet'}>Customers can ask for a return or another size from their order page.</Empty> : (
                            <ul className="grid gap-4 md:grid-cols-2">
                                {rows.map((r) => (
                                    <li key={r.id} className="rounded-lg border border-line bg-white p-4">
                                        <div className="flex items-start justify-between gap-3"><div><p className="font-semibold">{r.user?.name}</p><p className="text-sm text-muted">{dateTime(r.createdAt)}</p></div><span className="flex gap-1.5"><Tag tone="off">{r.type === 'EXCHANGE' ? 'Exchange' : 'Return'}</Tag><Tag tone={STATUS[r.status][1]}>{STATUS[r.status][0]}</Tag></span></div>
                                        <p className="mt-3">{r.reason}</p>
                                        {r.adminNote && <p className="mt-2 text-[15px] text-muted">Your note: {r.adminNote}</p>}
                                        <button type="button" onClick={() => navigate(`/orders/${r.orderId}`)} className="mt-2 py-1 font-semibold text-indigo-600">Order {orderNo(r.orderId)}, {money(r.order?.amount)}</button>
                                        {r.status === 'REQUESTED' && <div className="mt-3 flex gap-3"><Button size="sm" className="flex-1" onClick={() => act(r, 'APPROVED')}>Approve</Button><Button size="sm" variant="quiet" className="flex-1" onClick={() => act(r, 'REJECTED')}>Turn down</Button></div>}
                                        {r.status === 'APPROVED' && <Button size="sm" className="mt-3 w-full" onClick={() => act(r, 'COMPLETED')}>Mark as done</Button>}
                                    </li>
                                ))}
                            </ul>
                        )}
                        <Sheet open={Boolean(acting)} onClose={() => setActing(null)} title={ACTIONS[acting?.status]?.title || ''} footer={<Button className="w-full" onClick={save} busy={Boolean(busy)}>{ACTIONS[acting?.status]?.yes}</Button>}>
                            <Field as="textarea" label="Note to the customer (optional)" value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} hint={ACTIONS[acting?.status]?.hint} />
                        </Sheet>
                    </>
                );
            }}
        </Loaded>
    );
};

export default Returns;
