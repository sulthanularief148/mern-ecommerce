import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { usePageTitle } from '../context/PageTitle';
import { clearSearches, recentSearches, rememberSearch, searchProducts } from '../lib/search';
import Catalog from '../components/Catalog';
import Icon from '../components/Icon';
import { ProductGrid, ProductRail } from '../components/ProductCard';
import { Button, Chip, Empty, SectionHead } from '../components/ui';

const Search = () => {
    usePageTitle('Search');
    const { products } = useShop();
    const [params, setParams] = useSearchParams();
    const [text, setText] = useState(params.get('q') || '');
    const [recent, setRecent] = useState(recentSearches);
    const input = useRef(null);
    const results = useMemo(() => searchProducts(products, text), [products, text]);
    const types = useMemo(() => [...new Set(products.map((p) => p.subCategory).filter(Boolean))].slice(0, 8), [products]);

    useEffect(() => { if (!text) input.current?.focus(); }, []);  
    // Keep the words in the address, so coming back from a product shows the same results.
    useEffect(() => {
        const timer = setTimeout(() => setParams(text.trim() ? { q: text.trim() } : {}, { replace: true }), 300);
        return () => clearTimeout(timer);
    }, [text, setParams]);

    const remember = () => { rememberSearch(text); setRecent(recentSearches()); };

    return (
        <div className="page pt-3 md:pt-10">
            <form role="search" onSubmit={(e) => { e.preventDefault(); remember(); input.current?.blur(); }} className="relative mx-auto max-w-2xl">
                <Icon name="search" className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-muted" />
                <input
                    ref={input} value={text} onChange={(e) => setText(e.target.value)} enterKeyHint="search" aria-label="Search clothes" placeholder="Shirt, cotton, blue..."
                    className="h-12 w-full rounded-full bg-cloth pl-12 pr-12 outline-none focus:ring-2 focus:ring-indigo-400"
                />
                {text && <button type="button" aria-label="Clear" onClick={() => { setText(''); input.current?.focus(); }} className="absolute right-1 top-0.5 grid h-11 w-11 place-items-center text-muted"><Icon name="close" className="h-5 w-5" /></button>}
            </form>
            <div className="mt-6" onClick={remember}>
                <Catalog>
                    {!text.trim() ? (
                        <div className="space-y-10">
                            {recent.length > 0 && (
                                <section>
                                    <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Recent</h2><button type="button" onClick={(e) => { e.stopPropagation(); clearSearches(); setRecent([]); }} className="py-1 text-[15px] font-medium text-indigo-600">Clear</button></div>
                                    <div className="flex flex-wrap gap-2">{recent.map((r) => <Chip key={r} onClick={() => setText(r)}><Icon name="clock" className="h-4 w-4 text-muted" />{r}</Chip>)}</div>
                                </section>
                            )}
                            {types.length > 0 && <section><h2 className="mb-3 font-semibold">Look for</h2><div className="flex flex-wrap gap-2">{types.map((t) => <Chip key={t} onClick={() => setText(t)}>{t}</Chip>)}</div></section>}
                            {products.length > 2 && <section><SectionHead title="People like these" /><ProductRail products={products.filter((p) => p.bestseller).concat(products.filter((p) => !p.bestseller)).slice(0, 8)} /></section>}
                        </div>
                    ) : results.length === 0 ? (
                        <Empty icon="search" title={`No clothes found for "${text.trim()}"`} action={<Button to="/shop">See all clothes</Button>}>Check the spelling, or try a simpler word like shirt or dress.</Empty>
                    ) : (
                        <>
                            <p className="price mb-4 text-muted" aria-live="polite">{results.length} {results.length === 1 ? 'item' : 'items'}</p>
                            <ProductGrid products={results} />
                        </>
                    )}
                </Catalog>
            </div>
        </div>
    );
};

export default Search;
