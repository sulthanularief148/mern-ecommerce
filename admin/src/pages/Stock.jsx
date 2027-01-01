import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAction, usePageTitle } from '../context';
import { api } from '../lib/apiClient';
import { dateTime } from '../lib/format';
import { useLoad } from '../lib/useLoad';
import { Loaded, StockCount, Thumb } from '../components/bits';
import Table from '../components/Table';
import { Button, Chip, Empty, Field, SearchBox, Sheet, Tabs } from '../components/ui';
import { fetchProducts } from './Products';

const REASONS = { add: ['New stock arrived', 'Customer returned it', 'Counted again'], take: ['Damaged', 'Sold outside the store', 'Counted again'] };

const Change = ({ product, onClose, onDone }) => {
    const [run, busy] = useAction();
    const [way, setWay] = useState('add');
    const [amount, setAmount] = useState('');
    const [reason, setReason] = useState('');
    const n = Number(amount);
    const next = product.stock + (way === 'add' ? n : -n);
    const save = async () => {
        if (next < 0) { toast.error(`There are only ${product.stock} to take away`); return; }
        if (await run(() => api.post('/api/inventory/adjust', { productId: product.id, delta: way === 'add' ? n : -n, reason: reason.trim() }), { done: `${product.name}: ${next} in stock` })) onDone();
    };
    return (
        <Sheet open onClose={onClose} title="Change stock" footer={<Button onClick={save} busy={Boolean(busy)} disabled={!(n > 0) || !Number.isInteger(n) || !reason.trim()} className="w-full">{n > 0 ? `Save, ${Math.max(next, 0)} in stock` : 'Save'}</Button>}>
            <div className="mb-5 flex items-center gap-3"><Thumb src={product.images?.[0]} className="h-20 w-16" /><div><p className="font-medium">{product.name}</p><StockCount n={product.stock} /></div></div>
            <div className="flex gap-2"><Chip active={way === 'add'} onClick={() => { setWay('add'); setReason(''); }}>Add</Chip><Chip active={way === 'take'} onClick={() => { setWay('take'); setReason(''); }}>Take away</Chip></div>
            <Field label="How many" type="number" inputMode="numeric" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-4" />
            <p className="mb-2 mt-4 text-[15px] font-medium">Why</p>
            <div className="flex flex-wrap gap-2">{REASONS[way].map((r) => <Chip key={r} active={reason === r} onClick={() => setReason(r)}>{r}</Chip>)}</div>
            <Field label="Or write your own" value={reason} maxLength={200} onChange={(e) => setReason(e.target.value)} className="mt-4" />
        </Sheet>
    );
};

const Stock = () => {
    usePageTitle('Stock');
    const [params, setParams] = useSearchParams();
    const show = params.get('show') || 'all';
    const [text, setText] = useState('');
    const [limit, setLimit] = useState(50);
    const [editing, setEditing] = useState(null);
    const state = useLoad(useCallback(async () => {
        const [products, history] = await Promise.all([fetchProducts(), api.get('/api/inventory/activity').then((r) => r.data.data.adjustments).catch(() => [])]);
        return { products: products.sort((a, b) => a.stock - b.stock), history };
    }, []));
    return (
        <Loaded state={state}>
            {({ products, history }) => {
                const low = products.filter((p) => p.stock <= 5);
                const q = text.trim().toLowerCase();
                const rows = (show === 'low' ? low : products).filter((p) => !q || `${p.name} ${p.sku || ''}`.toLowerCase().includes(q));
                return (
                    <>
                        <Tabs value={show} onChange={(v) => setParams({ show: v }, { replace: true })} tabs={[{ value: 'all', label: 'All', count: products.length }, { value: 'low', label: 'Low or sold out', count: low.length }, { value: 'history', label: 'Changes' }]} />
                        {show === 'history' ? (
                            history.length ? <ul className="divide-y divide-line">{history.map((h) => <li key={h.id} className="flex items-center gap-3 py-3"><Thumb src={h.product?.images?.[0]} /><div className="min-w-0 flex-1"><p className="truncate font-medium">{h.product?.name}</p><p className="truncate text-sm text-muted">{h.reason}, {h.adjustedBy?.name}, {dateTime(h.createdAt)}</p></div><div className="price text-right"><p className={`font-semibold ${h.delta > 0 ? 'text-leaf-700' : 'text-madder-600'}`}>{h.delta > 0 ? '+' : ''}{h.delta}</p><p className="text-sm text-muted">{h.newStock} now</p></div></li>)}</ul> : <Empty icon="clock" title="No changes yet">When you add or take away stock by hand, it is noted here.</Empty>
                        ) : (
                            <>
                                <div className="mb-3 flex"><SearchBox value={text} onChange={setText} placeholder="Name or code" /></div>
                                <Table
                                    rows={rows.slice(0, limit)} onOpen={setEditing} empty={<Empty icon="layers" title={show === 'low' ? 'Nothing is running low' : 'No products here'}>{show === 'low' ? 'Products with 5 or fewer left show up here.' : ''}</Empty>}
                                    card={(p) => <span className="flex items-center gap-3"><Thumb src={p.images?.[0]} /><span className="min-w-0 flex-1 truncate font-medium">{p.name}</span><StockCount n={p.stock} /></span>}
                                    columns={[{ title: 'Product', render: (p) => <span className="flex items-center gap-3"><Thumb src={p.images?.[0]} /><b className="font-medium">{p.name}</b></span> }, { title: 'Code', render: (p) => p.sku }, { title: 'Category', render: (p) => p.category }, { title: 'In stock', align: 'right', render: (p) => <StockCount n={p.stock} /> }]}
                                />
                                {rows.length > limit && <div className="mt-5 text-center"><Button variant="secondary" onClick={() => setLimit((x) => x + 50)}>Show more</Button></div>}
                            </>
                        )}
                        {editing && <Change product={editing} onClose={() => setEditing(null)} onDone={() => { setEditing(null); state.reload(); }} />}
                    </>
                );
            }}
        </Loaded>
    );
};

export default Stock;
