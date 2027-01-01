import { useCallback, useState } from 'react';
import { useAction, useAdmin, usePageTitle } from '../context';
import { api } from '../lib/apiClient';
import { count, money } from '../lib/format';
import { useLoad } from '../lib/useLoad';
import { fetchProducts } from './Products';
import { Loaded, Thumb } from '../components/bits';
import { Button, Chip, Empty, Field, Panel } from '../components/ui';

const Discounts = () => {
    usePageTitle('Sale prices');
    const { confirm } = useAdmin();
    const [run, busy] = useAction();
    const [scope, setScope] = useState('ALL');
    const [target, setTarget] = useState('');
    const [type, setType] = useState('PERCENT');
    const [value, setValue] = useState('');
    const state = useLoad(useCallback(fetchProducts, []));

    return (
        <Loaded state={state}>
            {(products) => {
                const onSale = products.filter((p) => p.compareAtPrice > p.price);
                const choices = [...new Set(products.map((p) => (scope === 'CATEGORY' ? p.category : p.subCategory)))].sort();
                const chosen = scope === 'ALL' ? products : products.filter((p) => (scope === 'CATEGORY' ? p.category : p.subCategory) === target);
                const amount = Number(value);
                const good = amount > 0 && (type !== 'PERCENT' || amount < 100) && chosen.length > 0;
                const start = async () => {
                    const off = type === 'PERCENT' ? `${amount}%` : money(amount);
                    if (!await confirm({ title: 'Start this sale?', text: `${off} off ${count(chosen.length, 'product')}. Shoppers see the new prices right away.`, yes: 'Start sale', safe: true })) return;
                    if (await run(() => api.post('/api/discounts/apply', { scope, scopeValue: scope === 'ALL' ? undefined : target, type, value: amount }), { done: 'The sale is on', key: 'start' })) { setValue(''); state.reload(); }
                };
                const end = async (ids) => {
                    if (!ids && !await confirm({ title: 'End the whole sale?', text: `${count(onSale.length, 'product')} go back to the normal price.`, yes: 'End sale', no: 'Keep it on' })) return;
                    if (await run(() => api.post('/api/discounts/clear', ids ? { scope: 'PRODUCTS', productIds: ids } : { scope: 'ALL' }), { done: 'Back to the normal price', key: ids?.[0] || 'end' })) state.reload();
                };
                return (
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.3fr] lg:items-start">
                        <Panel title="Start a sale">
                            <p className="mb-2 text-[15px] font-medium">On which products</p>
                            <div className="flex flex-wrap gap-2">{[['ALL', 'Everything'], ['CATEGORY', 'One category'], ['SUBCATEGORY', 'One type']].map(([v, l]) => <Chip key={v} active={scope === v} onClick={() => { setScope(v); setTarget(''); }}>{l}</Chip>)}</div>
                            {scope !== 'ALL' && <Field as="select" label={scope === 'CATEGORY' ? 'Category' : 'Type'} value={target} onChange={(e) => setTarget(e.target.value)} className="mt-4"><option value="">Choose one</option>{choices.map((c) => <option key={c}>{c}</option>)}</Field>}
                            <p className="mb-2 mt-4 text-[15px] font-medium">How much off</p>
                            <div className="flex gap-2"><Chip active={type === 'PERCENT'} onClick={() => setType('PERCENT')}>Percent</Chip><Chip active={type === 'FLAT'} onClick={() => setType('FLAT')}>Rupees</Chip></div>
                            <Field label={type === 'PERCENT' ? 'Percent off' : 'Rupees off each'} type="number" inputMode="numeric" min="1" value={value} onChange={(e) => setValue(e.target.value)} className="mt-4" />
                            <Button className="mt-5 w-full" disabled={!good} busy={busy === 'start'} onClick={start}>Start sale</Button>
                        </Panel>
                        <Panel title={`On sale now (${onSale.length})`} action={onSale.length > 1 && <Button size="sm" variant="danger" busy={busy === 'end'} onClick={() => end()}>End all</Button>}>
                            {onSale.length === 0 ? <Empty icon="tag" title="Nothing is on sale" /> : <ul className="divide-y divide-line">{onSale.map((p) => <li key={p.id} className="flex items-center gap-3 py-3"><Thumb src={p.images?.[0]} /><div className="min-w-0 flex-1"><p className="truncate font-medium">{p.name}</p><p className="price"><b className="font-semibold text-madder-600">{money(p.price)}</b> <s className="text-sm text-muted">{money(p.compareAtPrice)}</s></p></div><Button size="sm" variant="quiet" busy={busy === p.id} onClick={() => end([p.id])}>End</Button></li>)}</ul>}
                        </Panel>
                    </div>
                );
            }}
        </Loaded>
    );
};

export default Discounts;
