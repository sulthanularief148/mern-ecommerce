import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useShop } from '../context/ShopContext';
import { usePageTitle } from '../context/PageTitle';
import { deliveryMethodsFor, estimatedDeliveryDate, money, FREE_SHIPPING_THRESHOLD } from '../constant/checkout';
import { recordRecentlyViewed } from '../lib/recentlyViewed';
import { useJsonLd } from '../lib/useJsonLd';
import { fetchFrequentlyBoughtTogether, fetchProduct } from '../services/productApi';
import { SizePicker } from '../components/AddSheet';
import Icon from '../components/Icon';
import RecentlyViewed from '../components/RecentlyViewed';
import { ProductRail } from '../components/ProductCard';
import Gallery from '../components/product/Gallery';
import Questions from '../components/product/Questions';
import Reviews from '../components/product/Reviews';
import { SlowNote } from '../components/Skeletons';
import { Button, Empty, ErrorState, IconButton, Price, Quantity, SectionHead, Sheet, Stars } from '../components/ui';

const Fold = ({ title, open, children }) => (
    <details open={open} className="group border-b border-line">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">{title}<Icon name="down" className="h-4 w-4 text-muted transition-transform group-open:rotate-180" /></summary>
        <div className="pb-5">{children}</div>
    </details>
);

const SizeChart = ({ rows }) => (
    <div className="overflow-x-auto">
        <table className="price w-full text-left">
            <thead><tr className="border-b border-line">{Object.keys(rows[0]).map((c) => <th key={c} className="py-3 pr-4 font-semibold capitalize">{c}</th>)}</tr></thead>
            <tbody>{rows.map((row, i) => <tr key={i} className="border-b border-line last:border-0">{Object.keys(rows[0]).map((c) => <td key={c} className="py-3 pr-4">{row[c]}</td>)}</tr>)}</tbody>
        </table>
        <p className="mt-4 text-sm text-muted">Measurements can differ by about an inch.</p>
    </div>
);

const ProductSkeleton = () => (
    <div className="md:page md:grid md:grid-cols-2 md:gap-12 md:pt-10">
        <div className="skeleton aspect-[4/5]" />
        <div className="space-y-4 p-4 md:p-0"><div className="skeleton h-7 w-4/5 rounded" /><div className="skeleton h-7 w-1/3 rounded" /><div className="skeleton h-12 w-full rounded" /><SlowNote /></div>
    </div>
);

const Product = () => {
    const { productId } = useParams();
    const navigate = useNavigate();
    const { products, status, settings, store, isWishlisted, toggleWishlist, addToCart, loadCatalog } = useShop();
    const listed = products.find((p) => p.id === productId);
    const [fetched, setFetched] = useState(null);
    const [failed, setFailed] = useState(null);
    const [together, setTogether] = useState([]);
    const [size, setSize] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [missing, setMissing] = useState(false);
    const [busy, setBusy] = useState('');
    const [chart, setChart] = useState(false);

    const product = fetched?.id === productId ? fetched : listed;
    usePageTitle(product?.name || 'Product');

    // The list may be a few minutes old, so ask for this product's current
    // price and stock too.
    useEffect(() => {
        let live = true;
        setFailed(null); setQuantity(1); setMissing(false); setTogether([]);
        fetchProduct(productId).then((p) => { if (live) setFetched(p); }).catch((error) => { if (live) setFailed(error.response?.status === 404 ? 'gone' : 'network'); });
        fetchFrequentlyBoughtTogether(productId).then((list) => { if (live) setTogether(list); }).catch(() => {});
        recordRecentlyViewed(productId);
        return () => { live = false; };
    }, [productId]);

    const sizes = product?.sizes;
    useEffect(() => { setSize(sizes?.length === 1 ? sizes[0] : ''); }, [productId, sizes?.length]);  

    useJsonLd(product ? {
        '@context': 'https://schema.org', '@type': 'Product',
        name: product.name, description: product.description, image: product.images, sku: product.sku || undefined,
        offers: { '@type': 'Offer', priceCurrency: 'INR', price: product.price, availability: `https://schema.org/${product.stock > 0 ? 'InStock' : 'OutOfStock'}` },
        ...(product.reviewCount ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: product.averageRating, reviewCount: product.reviewCount } } : {}),
    } : null);

    if (failed === 'gone' || (!product && failed && status === 'ready')) {
        return failed === 'gone'
            ? <Empty icon="shop" title="This one is no longer sold" action={<Button to="/shop">See all clothes</Button>}>It may have been taken down. There is more to look at in the shop.</Empty>
            : <ErrorState message="Check your internet and try again." onRetry={() => window.location.reload()} />;
    }
    if (!product && status === 'error' && failed) return <ErrorState message="Check your internet and try again." onRetry={loadCatalog} />;
    if (!product) return <ProductSkeleton />;

    const saved = isWishlisted(product.id);
    const soldOut = product.stock === 0;
    const methods = deliveryMethodsFor(settings);
    const freeOver = settings?.freeShippingThreshold ?? FREE_SHIPPING_THRESHOLD;
    const details = [
        ['Fabric', product.fabric], ['Made of', product.fabricComposition], ['Weight', product.gsm ? `${product.gsm} GSM` : null], ['Pattern', product.pattern],
        ['Colour', product.color], ['Good for', product.occasion], ['Measurements', product.dimensions], ['Item code', product.sku],
    ].filter(([, v]) => v);
    const related = products.filter((p) => p.id !== product.id && p.category === product.category && p.stock !== 0)
        .sort((a, b) => Number(b.subCategory === product.subCategory) - Number(a.subCategory === product.subCategory)).slice(0, 8);

    const add = async (then) => {
        if (!size) {
            setMissing(true);
            document.getElementById('sizes')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }
        setBusy(then);
        const added = await addToCart(product, size, quantity);
        setBusy('');
        if (!added) return;
        if (then === 'buy') navigate('/checkout');
        else toast.success('Added to your bag. Tap to open it', { onClick: () => navigate('/cart') });
    };

    const share = async () => {
        const url = window.location.href;
        try {
            if (navigator.share) await navigator.share({ title: product.name, url });
            else { await navigator.clipboard.writeText(url); toast.success('Link copied'); }
        } catch {
            // They closed the share panel.
        }
    };

    const actions = soldOut ? <Button disabled className="flex-1">Sold out</Button> : (
        <>
            <Button variant="secondary" className="flex-1 !px-3" busy={busy === 'bag'} onClick={() => add('bag')}>Add to bag</Button>
            <Button className="flex-1 !px-3" busy={busy === 'buy'} onClick={() => add('buy')}>Buy now</Button>
        </>
    );

    return (
        <div className="md:page md:pt-8">
            <nav aria-label="You are here" className="mb-6 hidden gap-2 text-[15px] text-muted md:flex">
                <Link to="/shop" className="hover:underline">Shop</Link><span aria-hidden="true">/</span>
                <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:underline">{product.category}</Link><span aria-hidden="true">/</span>
                <span className="truncate text-ink">{product.name}</span>
            </nav>
            <div className="md:grid md:grid-cols-[1.1fr_1fr] md:gap-10 lg:gap-16">
                <div className="md:sticky md:top-24 md:self-start"><Gallery product={product} /></div>
                <div className="px-4 pt-5 md:p-0">
                    <div className="flex items-start gap-2">
                        <h2 className="flex-1 text-[1.35rem] font-semibold leading-tight md:text-3xl">{product.name}</h2>
                        <IconButton icon="share" label="Share" onClick={share} className="-mt-2" />
                        <IconButton icon="heart" label={saved ? 'Remove from saved' : 'Save'} filled={saved} aria-pressed={saved} onClick={() => toggleWishlist(product)} className={`-mr-2 -mt-2 ${saved ? '!text-madder-500' : ''}`} />
                    </div>
                    {product.reviewCount > 0 && <a href="#reviews" className="mt-1 inline-flex items-center gap-2 text-[15px] text-muted"><Stars value={product.averageRating} /> {product.averageRating}, {product.reviewCount} {product.reviewCount === 1 ? 'review' : 'reviews'}</a>}
                    <div className="mt-2"><Price product={product} big /></div>
                    {soldOut ? <p className="mt-2 font-semibold text-madder-600">Sold out. Save it and check back later.</p>
                        : product.stock <= 5 ? <p className="mt-2 font-semibold text-madder-600">Only {product.stock} left</p>
                            : <p className="mt-2 flex items-center gap-1.5 font-medium text-leaf-700"><Icon name="check" className="h-4 w-4" /> In stock</p>}

                    <div id="sizes" className="mt-6">
                        <div className="mb-2.5 flex items-center justify-between">
                            <p className="font-semibold">Size{size && <span className="font-normal text-muted">: {size}</span>}</p>
                            {product.sizeChart?.length > 0 && <button type="button" onClick={() => setChart(true)} className="inline-flex items-center gap-1.5 py-1 font-medium text-indigo-600"><Icon name="ruler" className="h-5 w-5" /> Size chart</button>}
                        </div>
                        <SizePicker sizes={product.sizes} value={size} onChange={(s) => { setSize(s); setMissing(false); }} error={missing} />
                    </div>
                    {!soldOut && <div className="mt-5 flex items-center gap-4"><span className="font-semibold">Quantity</span><Quantity value={quantity} onChange={setQuantity} max={product.stock ?? 99} /></div>}
                    <div className="mt-6 hidden gap-3 md:flex">{actions}</div>

                    <ul className="mt-6 space-y-3 rounded-swatch bg-cloth p-4">
                        <li className="flex gap-3"><Icon name="truck" className="h-6 w-6 text-indigo-600" /><span>Get it by <b className="font-semibold">{estimatedDeliveryDate('STANDARD').split(' to ')[1]}</b><span className="block text-[15px] text-muted">{product.price >= freeOver ? 'Free delivery' : `${money(methods.STANDARD.fee)} delivery, free over ${money(freeOver)}`}</span></span></li>
                        {settings?.paymentMethods?.cod !== false && <li className="flex gap-3"><Icon name="cash" className="h-6 w-6 text-indigo-600" />Cash on delivery</li>}
                        <li className="flex gap-3"><Icon name="returns" className="h-6 w-6 text-indigo-600" />Return or exchange within {store.returnDays} days</li>
                    </ul>

                    <div className="mt-4">
                        <Fold title="About this item" open><p className="whitespace-pre-line">{product.description}</p></Fold>
                        {details.length > 0 && <Fold title="Fabric and details"><dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5">{details.map(([k, v]) => <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd>{v}</dd></div>)}</dl></Fold>}
                        {product.careInstructions && <Fold title="How to wash it"><p className="whitespace-pre-line">{product.careInstructions}</p></Fold>}
                        <Fold title="Returns and exchange"><p>If it doesn&rsquo;t fit or isn&rsquo;t right, ask for a return or another size from your order page within {store.returnDays} days. Keep the tags on and don&rsquo;t wash it. <Link to="/return-policy" className="font-semibold text-indigo-600 underline">Read the full policy</Link></p></Fold>
                    </div>
                </div>
            </div>

            <div className="mt-10 space-y-12 px-4 md:mt-20 md:space-y-16 md:px-0">
                <div className="grid gap-12 md:grid-cols-2 md:gap-16"><Reviews productId={product.id} /><Questions productId={product.id} /></div>
                {together.length > 0 && <section><SectionHead title="Often bought together" /><ProductRail products={together} /></section>}
                {related.length > 1 && <section><SectionHead title="More like this" to={`/shop?category=${encodeURIComponent(product.category)}`} /><ProductRail products={related} /></section>}
                <RecentlyViewed excludeId={product.id} />
            </div>

            <div className="safe-b fixed inset-x-0 bottom-0 z-30 bg-white shadow-bar md:hidden"><div className="flex gap-3 px-4 py-2.5">{actions}</div></div>
            {product.sizeChart?.length > 0 && <Sheet open={chart} onClose={() => setChart(false)} title="Size chart"><SizeChart rows={product.sizeChart} /></Sheet>}
        </div>
    );
};

export default Product;
