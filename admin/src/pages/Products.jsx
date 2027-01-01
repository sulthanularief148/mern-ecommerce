import { useCallback, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAction, usePageTitle } from '../context';
import { api } from '../lib/apiClient';
import { downloadBlob } from '../lib/downloadBlob';
import { count, money } from '../lib/format';
import { useLoad } from '../lib/useLoad';
import { Loaded, StockCount, Tag, Thumb } from '../components/bits';
import Table from '../components/Table';
import { Button, Chip, Empty, Row, SearchBox, Sheet } from '../components/ui';

export const fetchProducts = async () => (await api.get('/api/products/list')).data.data.products || [];

const List = ({ products, reload }) => {
    const navigate = useNavigate();
    const [run, busy] = useAction();
    const [text, setText] = useState('');
    const [filter, setFilter] = useState('');
    const [limit, setLimit] = useState(40);
    const [tools, setTools] = useState(false);
    const [problems, setProblems] = useState(null);
    const file = useRef(null);
    const categories = useMemo(() => [...new Set(products.map((p) => p.category))].sort(), [products]);

    const rows = useMemo(() => {
        const q = text.trim().toLowerCase();
        return products
            .filter((p) => !q || [p.name, p.sku, p.category, p.subCategory, p.color].filter(Boolean).join(' ').toLowerCase().includes(q))
            .filter((p) => !filter || (filter === ':low' ? p.stock <= 5 : filter === ':sale' ? p.compareAtPrice > p.price : p.category === filter))
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }, [products, text, filter]);

    const exportCsv = () => run(async () => downloadBlob((await api.get('/api/products/admin/export', { responseType: 'blob' })).data, `products-${new Date().toISOString().slice(0, 10)}.csv`), { failed: "The file didn't download. Please try again.", key: 'export' });
    const importCsv = async (e) => {
        const chosen = e.target.files?.[0];
        e.target.value = '';
        if (!chosen) return;
        await run(async () => {
            const data = new FormData();
            data.append('file', chosen);
            const { created, updated, errors } = (await api.post('/api/products/admin/import', data)).data.data;
            toast.success(`${created} added, ${updated} updated`);
            if (errors.length) setProblems(errors); else setTools(false);
            await reload();
        }, { failed: "The file didn't upload. Please try again.", key: 'import' });
    };

    return (
        <>
            <div className="mb-3 flex gap-2"><SearchBox value={text} onChange={setText} placeholder="Name, code or colour" /><Button variant="quiet" className="!px-4" onClick={() => setTools(true)}>Import</Button><Button to="/products/new" className="hidden lg:inline-flex">Add product</Button></div>
            <div className="rail -mx-4 mb-4 px-4 md:mx-0 md:px-0">
                {[['', 'All'], ...categories.map((c) => [c, c]), [':low', 'Low stock'], [':sale', 'On sale']].map(([value, label]) => <Chip key={value} active={filter === value} onClick={() => setFilter(value)}>{label}</Chip>)}
            </div>
            <p className="price mb-2 text-[15px] text-muted" aria-live="polite">{count(rows.length, 'product')}</p>
            <Table
                rows={rows.slice(0, limit)} onOpen={(p) => navigate(`/products/${p.id}`)}
                empty={products.length ? <Empty icon="search" title="No product matches">Try a shorter word, or choose All.</Empty> : <Empty icon="shop" title="No products yet" action={<Button to="/products/new">Add your first product</Button>}>You need a photo, a name, a price and sizes.</Empty>}
                card={(p) => (
                    <span className="flex gap-3"><Thumb src={p.images?.[0]} className="h-[76px] w-[60px]" /><span className="min-w-0 flex-1"><b className="line-clamp-2 font-medium">{p.name}</b><span className="price block"><b className="font-semibold">{money(p.price)}</b>{p.compareAtPrice > p.price && <s className="ml-2 text-sm text-muted">{money(p.compareAtPrice)}</s>}</span><span className="flex items-center gap-2 text-[15px]"><StockCount n={p.stock} /><span className="truncate text-muted">{p.category}, {p.subCategory}</span></span></span></span>
                )}
                columns={[
                    { title: 'Product', render: (p) => <span className="flex items-center gap-3"><Thumb src={p.images?.[0]} /><span><b className="font-medium">{p.name}</b><span className="block text-sm text-muted">{p.sku}</span></span></span> },
                    { title: 'Category', render: (p) => <>{p.category}<span className="block text-sm text-muted">{p.subCategory}</span></> },
                    { title: 'Stock', render: (p) => <StockCount n={p.stock} /> },
                    { title: '', render: (p) => <span className="flex gap-1.5">{p.compareAtPrice > p.price && <Tag tone="bad">On sale</Tag>}{p.bestseller && <Tag tone="wait">Best seller</Tag>}</span> },
                    { title: 'Price', align: 'right', render: (p) => <><b className="font-semibold">{money(p.price)}</b>{p.compareAtPrice > p.price && <s className="block text-sm text-muted">{money(p.compareAtPrice)}</s>}</> },
                ]}
            />
            {rows.length > limit && <div className="mt-5 text-center"><Button variant="secondary" onClick={() => setLimit((n) => n + 40)}>Show more</Button></div>}
            <Sheet open={tools} onClose={() => { setTools(false); setProblems(null); }} title="Import and export">
                <p className="text-muted">Download your products as a spreadsheet (CSV), change them there, then upload the file again. Rows with the same id are updated, new rows are added.</p>
                <div className="mt-3 divide-y divide-line"><Row icon="download" title={busy === 'export' ? 'Downloading' : 'Download all products'} onClick={exportCsv} /><Row icon="upload" title={busy === 'import' ? 'Uploading' : 'Upload a changed file'} onClick={() => file.current.click()} /></div>
                <input ref={file} type="file" accept=".csv,text/csv" onChange={importCsv} className="hidden" />
                {problems && <div className="mt-4 rounded-lg bg-madder-50 p-4"><p className="font-semibold text-madder-700">{count(problems.length, 'row')} had a problem</p><ul className="mt-1 max-h-48 space-y-1 overflow-y-auto text-[15px]">{problems.map((p, i) => <li key={i}>{typeof p === 'string' ? p : `Row ${p.line}: ${p.message}`}</li>)}</ul></div>}
            </Sheet>
        </>
    );
};

const Products = () => {
    usePageTitle('Products');
    const state = useLoad(useCallback(fetchProducts, []));
    return <Loaded state={state}>{(products) => <List products={products} reload={state.reload} />}</Loaded>;
};

export default Products;
