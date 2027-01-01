import { useCallback, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAction, useAdmin, usePageTitle } from '../context';
import { api } from '../lib/apiClient';
import { useLoad } from '../lib/useLoad';
import { fetchProducts } from './Products';
import { Loaded } from '../components/bits';
import { SaveBar } from '../components/layout/Shell';
import PhotoPicker from '../components/PhotoPicker';
import SizeChart from '../components/SizeChart';
import { Button, Chip, Field, Panel, Switch } from '../components/ui';

const CATEGORIES = ['Men', 'Women', 'Kids', 'Accessories'];
const TYPES = ['Shirts', 'T-shirts', 'Trousers', 'Jeans', 'Jackets', 'Dresses', 'Tops', 'Kurtas', 'Sarees', 'Joggers', 'Leggings', 'Shorts', 'Caps', 'Bags', 'Belts'];
const SIZE_SETS = { Letters: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'], Waist: ['28', '30', '32', '34', '36', '38', '40'], Kids: ['1-2Y', '2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y', '12-13Y'], 'One size': ['Free size'] };
const ALL_SIZES = Object.values(SIZE_SETS).flat();

const TEXT = ['name', 'description', 'category', 'subCategory', 'sku', 'fabric', 'fabricComposition', 'pattern', 'color', 'occasion', 'collectionName', 'gsm', 'dimensions', 'careInstructions', 'videoUrl'];
const blank = { ...Object.fromEntries(TEXT.map((k) => [k, ''])), category: 'Men', price: '', salePrice: '', stock: '', sizes: [], bestseller: false, sizeChart: null, photos: [] };

// The server keeps the selling price and the old price. People think of it
// the other way round: a normal price, and a sale price when there is a sale.
const fromProduct = (p) => {
    const onSale = p.compareAtPrice > p.price;
    return { ...blank, ...Object.fromEntries(TEXT.map((k) => [k, p[k] ?? ''])), price: String(onSale ? p.compareAtPrice : p.price), salePrice: onSale ? String(p.price) : '', stock: String(p.stock), sizes: p.sizes || [], bestseller: p.bestseller, sizeChart: p.sizeChart, photos: p.images || [] };
};

function check(f) {
    const e = {};
    if (!f.photos.length) e.photos = 'Add at least one photo';
    if (!f.name.trim()) e.name = 'Give it a name';
    if (!f.description.trim()) e.description = 'Write a line or two about it';
    if (!(Number(f.price) > 0)) e.price = 'Enter a price';
    if (f.salePrice && !(Number(f.salePrice) > 0 && Number(f.salePrice) < Number(f.price))) e.salePrice = 'Must be lower than the price';
    if (f.stock === '' || !(Number(f.stock) >= 0) || !Number.isInteger(Number(f.stock))) e.stock = 'Enter how many you have';
    if (!f.category.trim()) e.category = 'Choose a category';
    if (!f.subCategory.trim()) e.subCategory = 'Say what it is, like Shirts';
    if (!f.sizes.length) e.sizes = 'Choose at least one size';
    return e;
}

const Form = ({ id, product, products, collections }) => {
    const navigate = useNavigate();
    const { confirm } = useAdmin();
    const [run, busy] = useAction();
    const [form, setForm] = useState(product ? fromProduct(product) : blank);
    const [errors, setErrors] = useState({});
    const [set, setSet] = useState(() => Object.keys(SIZE_SETS).find((k) => SIZE_SETS[k].some((s) => product?.sizes?.includes(s))) || 'Letters');
    const [ownSize, setOwnSize] = useState('');

    const change = (key, value) => { setForm((f) => ({ ...f, [key]: value })); setErrors((e) => ({ ...e, [key]: '' })); };
    const bind = (key) => ({ value: form[key], error: errors[key], onChange: (e) => change(key, e.target.value) });
    const toggleSize = (s) => change('sizes', form.sizes.includes(s) ? form.sizes.filter((x) => x !== s) : [...form.sizes, s].sort((a, b) => (ALL_SIZES.indexOf(a) + 1 || 99) - (ALL_SIZES.indexOf(b) + 1 || 99)));
    const options = (key, more = []) => [...new Set([...products.map((p) => p[key]), ...more].filter(Boolean))].sort();
    const own = form.sizes.filter((s) => !ALL_SIZES.includes(s));

    const save = async (e) => {
        e.preventDefault();
        const found = check(form);
        setErrors(found);
        const first = Object.keys(found)[0];
        if (first) { document.getElementById(`f-${first}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
        const data = new FormData();
        const files = form.photos.filter((p) => typeof p !== 'string');
        files.forEach((file, i) => data.append(`image${i + 1}`, file));
        if (id) data.append('existingImages', JSON.stringify(form.photos.filter((p) => typeof p === 'string')));
        // Empty boxes are sent too when editing, so a detail can be removed.
        TEXT.forEach((k) => { const v = String(form[k]).trim(); if (v || id) data.append(k, v); });
        data.append('price', form.salePrice || form.price);
        if (form.salePrice || id) data.append('compareAtPrice', form.salePrice ? form.price : '');
        // Sent only when changed, so a sale made meanwhile isn't undone.
        if (!product || form.stock !== String(product.stock)) data.append('stock', form.stock);
        data.append('sizes', JSON.stringify(form.sizes));
        data.append('bestseller', form.bestseller);
        if (form.sizeChart || id) data.append('sizeChart', JSON.stringify(form.sizeChart));
        const ok = await run(() => (id ? api.patch(`/api/products/${id}`, data) : api.post('/api/products/add', data)), { done: id ? 'Product saved' : 'Product added. It is in the store now', failed: "The product didn't save. Check your internet and try again.", key: 'save' });
        if (ok) navigate('/products', { replace: true });
    };

    const remove = async () => {
        if (!await confirm({ title: 'Delete this product?', text: `${product.name} disappears from the store. Past orders keep showing it.`, no: 'Keep it' })) return;
        if (await run(() => api.post('/api/products/remove', { id }), { done: 'Product deleted', key: 'remove' })) navigate('/products', { replace: true });
    };

    return (
        <form onSubmit={save} noValidate className="space-y-5">
            <div id="f-photos"><Panel title="Photos"><PhotoPicker photos={form.photos} onChange={(p) => change('photos', p)} error={errors.photos} /><p className="mt-2 text-sm text-muted">Up to 4. The first one shows in the shop. Upright photos look best.</p></Panel></div>
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start">
                <Panel title="What it is" className="space-y-4">
                    <div id="f-name"><Field label="Name" placeholder="Blue cotton shirt" maxLength={200} {...bind('name')} /></div>
                    <div id="f-description"><Field as="textarea" label="Description" placeholder="The cloth, the fit and when to wear it" {...bind('description')} /></div>
                    <div className="grid grid-cols-2 gap-3">
                        <div id="f-category"><Field as="select" label="Category" {...bind('category')}>{options('category', [...CATEGORIES, form.category]).map((c) => <option key={c}>{c}</option>)}</Field></div>
                        <div id="f-subCategory"><Field label="Type" list="types" placeholder="Shirts" {...bind('subCategory')} /><datalist id="types">{options('subCategory', TYPES).map((t) => <option key={t} value={t} />)}</datalist></div>
                    </div>
                </Panel>
                <Panel title="Price and stock" className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                        <div id="f-price"><Field label="Price (₹)" type="number" inputMode="decimal" min="1" step="any" {...bind('price')} /></div>
                        <div id="f-salePrice"><Field label="Sale price (₹)" type="number" inputMode="decimal" min="1" step="any" hint="Empty if not on sale" {...bind('salePrice')} /></div>
                    </div>
                    <div id="f-stock"><Field label="How many in stock" type="number" inputMode="numeric" min="0" step="1" hint="All sizes together" {...bind('stock')} /></div>
                    <Switch checked={form.bestseller} onChange={(v) => change('bestseller', v)} label="Best seller" note="Shows it in the Best sellers row" />
                </Panel>
            </div>
            <div id="f-sizes"><Panel title="Sizes">
                <div className="rail mb-3">{Object.keys(SIZE_SETS).map((k) => <button key={k} type="button" aria-pressed={set === k} onClick={() => setSet(k)} className={`min-h-9 px-1 font-medium ${set === k ? 'text-indigo-600 underline decoration-2 underline-offset-8' : 'text-muted'}`}>{k}</button>)}</div>
                <div className="flex flex-wrap gap-2">{[...SIZE_SETS[set], ...own, ...form.sizes.filter((s) => ALL_SIZES.includes(s) && !SIZE_SETS[set].includes(s))].map((s) => <Chip key={s} active={form.sizes.includes(s)} onClick={() => toggleSize(s)}>{s}</Chip>)}</div>
                <div className="mt-3 flex max-w-xs gap-2"><input value={ownSize} onChange={(e) => setOwnSize(e.target.value)} aria-label="Another size" placeholder="Another size" maxLength={20} className="h-10 min-w-0 flex-1 rounded-lg border border-line px-3 outline-none focus:border-indigo-500" /><Button size="sm" variant="quiet" disabled={!ownSize.trim() || form.sizes.includes(ownSize.trim())} onClick={() => { toggleSize(ownSize.trim()); setOwnSize(''); }}>Add</Button></div>
                {errors.sizes && <p className="mt-2 text-sm text-madder-600">{errors.sizes}</p>}
            </Panel></div>
            <details className="group rounded-lg border border-line bg-white" open={Boolean(product?.fabric || product?.careInstructions)}>
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between px-4 text-lg font-semibold [&::-webkit-details-marker]:hidden md:px-5">More details (optional)<span className="text-2xl font-normal text-indigo-600 group-open:rotate-45">+</span></summary>
                <div className="space-y-4 px-4 pb-5 md:px-5">
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                        <Field label="Colour" {...bind('color')} /><Field label="Fabric" placeholder="Cotton" {...bind('fabric')} /><Field label="Made of" placeholder="100% cotton" {...bind('fabricComposition')} />
                        <Field label="Weight (GSM)" type="number" min="1" {...bind('gsm')} /><Field label="Pattern" placeholder="Checked" {...bind('pattern')} /><Field label="Good for" placeholder="Office" {...bind('occasion')} />
                        <Field label="Item code (SKU)" {...bind('sku')} /><Field as="select" label="Collection" {...bind('collectionName')}><option value="">None</option>{[...new Set([...collections.map((c) => c.name), form.collectionName].filter(Boolean))].map((c) => <option key={c}>{c}</option>)}</Field><Field label="Measurements" {...bind('dimensions')} />
                    </div>
                    <Field as="textarea" label="How to wash it" placeholder="Machine wash cold. Dry in the shade." {...bind('careInstructions')} />
                    <Field label="Video link" inputMode="url" placeholder="YouTube or a video file" {...bind('videoUrl')} />
                    <div><p className="mb-2 text-[15px] font-medium">Size chart</p><SizeChart value={form.sizeChart} onChange={(v) => change('sizeChart', v)} sizes={form.sizes} /></div>
                </div>
            </details>
            <SaveBar>{id && <Button variant="danger" onClick={remove} busy={busy === 'remove'}>Delete</Button>}<Button type="submit" busy={busy === 'save'} className="flex-1 lg:flex-none lg:px-10">{id ? 'Save changes' : 'Add product'}</Button></SaveBar>
        </form>
    );
};

const ProductForm = () => {
    const { id } = useParams();
    usePageTitle(id ? 'Edit product' : 'Add a product');
    const load = useCallback(async () => {
        const [products, collections] = await Promise.all([
            fetchProducts().catch((error) => { if (id) throw error; return []; }),
            api.get('/api/collections/admin/list').then((r) => r.data.data.collections).catch(() => []),
        ]);
        const product = id ? products.find((p) => p.id === id) || (await api.get(`/api/products/${id}`)).data.data.product : null;
        return { products, collections, product };
    }, [id]);
    const state = useLoad(load);
    return <Loaded state={state}>{(d) => <Form id={id} {...d} />}</Loaded>;
};

export default ProductForm;
