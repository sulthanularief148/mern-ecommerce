import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { usePageTitle } from '../context/PageTitle';
import { discountPercent } from '../constant/checkout';
import Catalog from '../components/Catalog';
import Icon from '../components/Icon';
import { ProductGrid } from '../components/ProductCard';
import { Button, Chip, Empty, Sheet } from '../components/ui';

const SORTS = [
    { value: '', label: 'Most popular' },
    { value: 'newest', label: 'Newest first' },
    { value: 'low', label: 'Price: low to high' },
    { value: 'high', label: 'Price: high to low' },
    { value: 'discount', label: 'Biggest discount' },
];
const PRICES = [
    { value: '0-499', label: 'Under ₹500' },
    { value: '500-999', label: '₹500 to ₹999' },
    { value: '1000-1999', label: '₹1,000 to ₹1,999' },
    { value: '2000-', label: '₹2,000 and up' },
];
const SIZE_ORDER = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL', 'Free size'];
const PAGE = 24;

const list = (params, key) => (params.get(key) || '').split(',').filter(Boolean);
const unique = (items) => [...new Set(items.filter(Boolean))];
const bySize = (a, b) => (SIZE_ORDER.indexOf(a) + 1 || 99) - (SIZE_ORDER.indexOf(b) + 1 || 99) || a.localeCompare(b, undefined, { numeric: true });

const SORTERS = {
    newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    discount: (a, b) => discountPercent(b) - discountPercent(a),
    '': (a, b) => Number(b.bestseller) - Number(a.bestseller) || (b.reviewCount || 0) - (a.reviewCount || 0) || new Date(b.createdAt) - new Date(a.createdAt),
};

const Group = ({ title, children }) => (
    <fieldset className="border-b border-line py-5 first:pt-0 last:border-0">
        <legend className="mb-3 font-semibold">{title}</legend>
        <div className="flex flex-wrap gap-2 pt-1">{children}</div>
    </fieldset>
);

const Filters = ({ options, params, toggle, setOne }) => {
    const many = (key, title, values) => values.length > 1 && (
        <Group title={title}>{values.map((v) => <Chip key={v} active={list(params, key).includes(v)} onClick={() => toggle(key, v)}>{v}</Chip>)}</Group>
    );
    return (
        <>
            {many('type', 'Type', options.types)}
            {many('size', 'Size', options.sizes)}
            <Group title="Price">{PRICES.map((p) => <Chip key={p.value} active={params.get('price') === p.value} onClick={() => setOne('price', params.get('price') === p.value ? '' : p.value)}>{p.label}</Chip>)}</Group>
            {many('color', 'Colour', options.colors)}
            {many('fabric', 'Fabric', options.fabrics)}
            <Group title="Show only">
                <Chip active={params.get('sale') === '1'} onClick={() => setOne('sale', params.get('sale') ? '' : '1')}>On sale</Chip>
                <Chip active={params.get('stock') === '1'} onClick={() => setOne('stock', params.get('stock') ? '' : '1')}>In stock</Chip>
            </Group>
        </>
    );
};

const FILTER_KEYS = ['type', 'size', 'price', 'color', 'fabric', 'sale', 'stock'];

const Shop = () => {
    const { products, categories } = useShop();
    const [params, setParams] = useSearchParams();
    const [sheet, setSheet] = useState(null);
    const [limit, setLimit] = useState(PAGE);

    const category = params.get('category') || '';
    const collection = params.get('collection') || '';
    const best = params.get('best') === '1';
    const sort = params.get('sort') || '';
    const title = collection || category || (best ? 'Best sellers' : params.get('sale') ? 'Sale' : 'All clothes');
    usePageTitle(title);

    const setOne = (key, value) => setParams((p) => { if (value) p.set(key, value); else p.delete(key); return p; }, { replace: true });
    const toggle = (key, value) => {
        const now = list(params, key);
        setOne(key, (now.includes(value) ? now.filter((v) => v !== value) : [...now, value]).join(','));
    };
    const clear = () => setParams((p) => { FILTER_KEYS.forEach((k) => p.delete(k)); return p; }, { replace: true });

    // Everything in this category, before the finer filters.
    const pool = useMemo(() => products.filter((p) => (!category || p.category === category) && (!collection || p.collectionName === collection) && (!best || p.bestseller)), [products, category, collection, best]);
    const options = useMemo(() => ({
        types: unique(pool.map((p) => p.subCategory)).sort(),
        sizes: unique(pool.flatMap((p) => p.sizes || [])).sort(bySize),
        colors: unique(pool.map((p) => p.color)).sort(),
        fabrics: unique(pool.map((p) => p.fabric)).sort(),
    }), [pool]);

    const query = params.toString();
    const shown = useMemo(() => {
        const p = new URLSearchParams(query);
        const [types, sizes, colors, fabrics] = ['type', 'size', 'color', 'fabric'].map((k) => list(p, k));
        const [min, max] = (p.get('price') || '-').split('-');
        return pool.filter((item) => (!types.length || types.includes(item.subCategory))
            && (!sizes.length || item.sizes?.some((s) => sizes.includes(s)))
            && (!colors.length || colors.includes(item.color))
            && (!fabrics.length || fabrics.includes(item.fabric))
            && (!min || item.price >= Number(min)) && (!max || item.price <= Number(max) + 0.99)
            && (!p.get('sale') || discountPercent(item) > 0)
            && (!p.get('stock') || item.stock !== 0))
            .sort((a, b) => Number(a.stock === 0) - Number(b.stock === 0) || (SORTERS[p.get('sort') || ''] || SORTERS[''])(a, b));
    }, [pool, query]);

    useEffect(() => { setLimit(PAGE); }, [query]);

    const active = FILTER_KEYS.reduce((n, k) => n + (params.get(k) ? list(params, k).length : 0), 0);
    const filters = <Filters options={options} params={params} toggle={toggle} setOne={setOne} />;
    const count = `${shown.length} ${shown.length === 1 ? 'item' : 'items'}`;

    return (
        <div>
            <div className="sticky top-14 z-20 border-b border-line bg-white md:static md:border-0">
                <nav aria-label="Categories" className="rail px-4 pt-3 sm:px-6 md:hidden">
                    <Chip active={!category && !collection} onClick={() => setParams({})}>All</Chip>
                    {categories.map((c) => <Chip key={c} active={category === c} onClick={() => setParams({ category: c })}>{c}</Chip>)}
                </nav>
                <div className="page flex items-center gap-2 py-2.5 md:items-end md:pb-6 md:pt-10">
                    <div className="mr-auto">
                        <h2 className="display hidden text-4xl md:block">{title}</h2>
                        <p className="price text-[15px] text-muted md:mt-2" aria-live="polite">{count}</p>
                    </div>
                    <button type="button" onClick={() => setSheet('sort')} className="inline-flex min-h-11 items-center gap-2 px-2 font-medium md:hidden"><Icon name="sort" className="h-5 w-5" /> Sort</button>
                    <button type="button" onClick={() => setSheet('filter')} className="inline-flex min-h-11 items-center gap-2 pl-2 font-medium lg:hidden"><Icon name="filter" className="h-5 w-5" /> Filter{active > 0 && <span className="price grid h-6 min-w-6 place-items-center rounded-full bg-indigo-600 px-1 text-sm text-white">{active}</span>}</button>
                    <label className="hidden items-center gap-3 md:flex"><span className="text-muted">Sort by</span>
                        <select value={sort} onChange={(e) => setOne('sort', e.target.value)} className="min-h-11 rounded-lg border border-line bg-white px-3 font-medium">{SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
                    </label>
                </div>
            </div>

            <div className="page pt-5 lg:grid lg:grid-cols-[250px_1fr] lg:gap-10 lg:pt-0">
                <aside aria-label="Filters" className="hidden lg:block">
                    {active > 0 && <button type="button" onClick={clear} className="mb-4 font-semibold text-indigo-600 underline underline-offset-4">Clear filters</button>}
                    {filters}
                </aside>
                <Catalog>
                    {shown.length === 0 ? (
                        <Empty icon="search" title="Nothing matches" action={<Button onClick={() => (active ? clear() : setParams({}))}>{active ? 'Clear filters' : 'See all clothes'}</Button>}>
                            {active ? 'Try taking off a filter or two.' : 'There is nothing here at the moment.'}
                        </Empty>
                    ) : (
                        <div>
                            <ProductGrid products={shown.slice(0, limit)} />
                            {shown.length > limit && <div className="mt-10 text-center"><Button variant="secondary" onClick={() => setLimit((n) => n + PAGE)}>Show more</Button></div>}
                        </div>
                    )}
                </Catalog>
            </div>

            <Sheet
                open={sheet === 'filter'} onClose={() => setSheet(null)} title="Filter"
                footer={<div className="flex gap-3"><Button variant="quiet" onClick={clear} disabled={!active}>Clear</Button><Button className="flex-1" onClick={() => setSheet(null)}>Show {count}</Button></div>}
            >{filters}</Sheet>
            <Sheet open={sheet === 'sort'} onClose={() => setSheet(null)} title="Sort by">
                <div role="radiogroup" aria-label="Sort by" className="-my-3">
                    {SORTS.map((s) => (
                        <button key={s.value} type="button" role="radio" aria-checked={sort === s.value} onClick={() => { setOne('sort', s.value); setSheet(null); }} className={`flex min-h-14 w-full items-center justify-between border-b border-line text-left last:border-0 ${sort === s.value ? 'font-semibold text-indigo-600' : ''}`}>
                            {s.label}{sort === s.value && <Icon name="check" className="h-5 w-5" />}
                        </button>
                    ))}
                </div>
            </Sheet>
        </div>
    );
};

export default Shop;
