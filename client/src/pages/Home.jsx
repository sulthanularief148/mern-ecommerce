import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { usePageTitle } from '../context/PageTitle';
import { money, discountPercent, FREE_SHIPPING_THRESHOLD } from '../constant/checkout';
import Catalog from '../components/Catalog';
import Fabric, { weaveFor } from '../components/Fabric';
import Icon from '../components/Icon';
import Newsletter from '../components/Newsletter';
import RecentlyViewed from '../components/RecentlyViewed';
import { ProductGrid, ProductPhoto, ProductRail } from '../components/ProductCard';
import { Button, SectionHead } from '../components/ui';

// Banner links come from the admin panel: pages of this store open in place,
// anything else opens in a new tab.
const BannerLink = ({ to, className, children }) => {
    if (!to) return <div className={className}>{children}</div>;
    if (to.startsWith('/')) return <Link to={to} className={className}>{children}</Link>;
    return <a href={to} target="_blank" rel="noreferrer" className={className}>{children}</a>;
};

const Banner = ({ banner, tall, eager }) => (
    <BannerLink to={banner.linkUrl} className={`group relative block w-full overflow-hidden bg-indigo-600 ${tall ? 'aspect-[4/5] sm:aspect-[16/9] lg:aspect-[21/9]' : 'aspect-[16/10] rounded-swatch sm:aspect-[21/8]'}`}>
        <img src={banner.imageUrl} alt="" loading={eager ? 'eager' : 'lazy'} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-indigo-900/85 via-indigo-900/25 to-transparent lg:bg-gradient-to-r" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-8 lg:inset-y-0 lg:right-auto lg:flex lg:max-w-xl lg:flex-col lg:justify-center lg:p-14">
            <h2 className={`display ${tall ? 'text-[2.1rem] sm:text-5xl' : 'text-2xl sm:text-4xl'}`}>{banner.title}</h2>
            {banner.subtitle && <p className="mt-2 max-w-md text-white/90 sm:text-lg">{banner.subtitle}</p>}
            {banner.linkUrl && <span className="mt-5 inline-flex min-h-12 w-fit items-center rounded-lg bg-white px-6 font-semibold text-indigo-600 group-hover:bg-indigo-50">{banner.ctaLabel || 'Shop now'}</span>}
        </div>
    </BannerLink>
);

const HeroSlides = ({ banners }) => {
    const rail = useRef(null);
    const [index, setIndex] = useState(0);
    useEffect(() => {
        const el = rail.current;
        const onScroll = () => setIndex(Math.round(el.scrollLeft / el.clientWidth));
        el.addEventListener('scroll', onScroll, { passive: true });
        return () => el.removeEventListener('scroll', onScroll);
    }, []);
    return (
        <div className="relative">
            <div ref={rail} className="rail !gap-0">{banners.map((b, i) => <div key={b.id} className="w-full"><Banner banner={b} tall eager={i === 0} /></div>)}</div>
            {banners.length > 1 && (
                <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1">
                    {banners.map((b, i) => (
                        <button key={b.id} type="button" aria-label={`Banner ${i + 1}`} aria-current={i === index} onClick={() => rail.current.scrollTo({ left: i * rail.current.clientWidth, behavior: 'smooth' })} className="p-1.5">
                            <span className={`block h-1.5 rounded-full bg-white transition-all ${i === index ? 'w-6' : 'w-1.5 opacity-60'}`} />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

// What the store opens with until a hero banner is added in the admin panel:
// Madras cloth with the newest pieces laid on it.
const ClothHero = ({ products }) => {
    const pieces = products.filter((p) => p.images?.[0]).slice(0, 3);
    return (
        <Fabric weave="indigo" scale={1.8} tooth={18} top={false} className="pb-2">
            <div className="page grid items-end gap-2 pt-6 md:grid-cols-[1.1fr_1fr] md:items-center md:gap-10 md:pt-0">
                <div className="w-fit max-w-xl bg-white px-5 py-6 md:my-16 md:px-9 md:py-10">
                    <h2 className="display text-[2.15rem] text-indigo-600 sm:text-5xl lg:text-6xl">Everyday clothes for the whole family</h2>
                    <p className="mt-3 max-w-md text-lg text-ink">Shirts, dresses and kids&rsquo; wear, delivered to your door across India.</p>
                    <Button to="/shop?sort=newest" className="mt-5">Shop new arrivals</Button>
                </div>
                <div className="flex justify-end gap-3 pb-7 pt-3 md:gap-5 md:py-12">
                    {pieces.map((p, i) => (
                        <Link key={p.id} to={`/product/${p.id}`} aria-label={p.name} className={`block aspect-[4/5] w-1/3 overflow-hidden rounded-swatch border-4 border-white bg-white shadow-lift ${['', 'md:-translate-y-6', 'md:translate-y-5'][i]}`}>
                            <ProductPhoto product={p} eager />
                        </Link>
                    ))}
                </div>
            </div>
        </Fabric>
    );
};

const Categories = ({ categories }) => (
    <section aria-label="Shop by category" className="grid grid-cols-2 gap-3 md:auto-cols-fr md:grid-flow-col md:grid-cols-none md:gap-5">
        {categories.map((name, i) => (
            <Link key={name} to={`/shop?category=${encodeURIComponent(name)}`} className={`group block ${i === categories.length - 1 && i % 2 === 0 ? 'col-span-2 md:col-span-1' : ''}`}>
                <Fabric weave={weaveFor(name, i)} className="flex h-28 items-end p-3 md:h-44">
                    <span className="display mb-1 bg-white px-3 py-1.5 text-lg group-hover:underline md:text-xl">{name}</span>
                </Fabric>
            </Link>
        ))}
    </section>
);

const Facts = () => {
    const { settings, store } = useShop();
    const facts = [
        { icon: 'truck', title: `Free delivery over ${money(settings?.freeShippingThreshold ?? FREE_SHIPPING_THRESHOLD)}`, note: 'Arrives in 4 to 6 working days' },
        settings?.paymentMethods?.cod !== false && { icon: 'cash', title: 'Cash on delivery', note: 'Pay when it reaches you' },
        { icon: 'returns', title: `${store.returnDays} days to return`, note: 'Or swap it for another size' },
    ].filter(Boolean);
    return (
        <ul className="divide-y divide-line border-y border-line md:grid md:grid-cols-3 md:divide-x md:divide-y-0">
            {facts.map((f) => (
                <li key={f.title} className="flex items-center gap-4 py-4 md:justify-center md:py-7">
                    <Icon name={f.icon} className="h-7 w-7 text-indigo-600" />
                    <div><p className="font-semibold">{f.title}</p><p className="text-[15px] text-muted">{f.note}</p></div>
                </li>
            ))}
        </ul>
    );
};

const Home = () => {
    usePageTitle('');
    const { products, banners, collections, categories } = useShop();
    const slot = (name) => banners.filter((b) => b.slot === name);
    const hero = slot('HERO');
    const promo = slot('PROMO')[0];
    const picks = slot('EDITORS_PICK');

    const newest = [...products].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const onSale = products.filter((p) => discountPercent(p) > 0 && p.stock !== 0).sort((a, b) => discountPercent(b) - discountPercent(a)).slice(0, 10);
    const best = products.filter((p) => p.bestseller).slice(0, 10);
    const sets = collections.map((c) => ({ ...c, count: products.filter((p) => p.collectionName === c.name).length })).filter((c) => c.count > 0);

    return (
        <>
            <div className="page py-3 md:hidden">
                <Link to="/search" className="flex h-12 items-center gap-3 rounded-full bg-cloth px-5 text-muted"><Icon name="search" className="h-5 w-5" /> Search shirts, dresses, kids&rsquo; wear</Link>
            </div>
            {hero.length > 0 ? <HeroSlides banners={hero} /> : <ClothHero products={newest} />}
            <div className="page mt-7 space-y-12 md:mt-12 md:space-y-20">
                <Catalog>
                    {products.length === 0 ? (
                        <div className="py-10 text-center"><p className="text-xl font-semibold">New clothes are on the way</p><p className="mt-1 text-muted">Nothing is up for sale just now. Please come back soon.</p></div>
                    ) : (
                        <>
                            {categories.length > 0 && <Categories categories={categories} />}
                            {onSale.length >= 2 && <section><SectionHead title="On sale now" to="/shop?sale=1" /><ProductRail products={onSale} /></section>}
                            <section><SectionHead title="New arrivals" to="/shop?sort=newest" /><ProductGrid products={newest.slice(0, 8)} /></section>
                            {promo && <Banner banner={promo} />}
                            {best.length >= 2 && <section><SectionHead title="Best sellers" to="/shop?best=1" /><ProductRail products={best} /></section>}
                            {sets.length > 0 && (
                                <section>
                                    <SectionHead title="Collections" />
                                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                        {sets.map((c, i) => (
                                            <Link key={c.id} to={`/shop?collection=${encodeURIComponent(c.name)}`} className="group flex items-center gap-4">
                                                {c.imageUrl
                                                    ? <img src={c.imageUrl} alt="" loading="lazy" className="h-24 w-24 shrink-0 rounded-swatch object-cover" />
                                                    : <Fabric weave={weaveFor('', i)} tooth={8} className="h-24 w-24 shrink-0" />}
                                                <span className="min-w-0"><span className="block text-lg font-semibold group-hover:underline">{c.name}</span>{c.description && <span className="line-clamp-2 block text-muted">{c.description}</span>}<span className="block text-sm text-muted">{c.count} {c.count === 1 ? 'item' : 'items'}</span></span>
                                            </Link>
                                        ))}
                                    </div>
                                </section>
                            )}
                            {picks.length > 0 && (
                                <section>
                                    <SectionHead title="Our picks" />
                                    <div className="rail -mx-4 scroll-px-4 px-4 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:px-0">
                                        {picks.map((b) => (
                                            <BannerLink key={b.id} to={b.linkUrl} className="group block w-[70vw] max-w-sm md:w-auto md:max-w-none">
                                                <img src={b.imageUrl} alt="" loading="lazy" className="aspect-[4/5] w-full rounded-swatch object-cover" />
                                                <p className="mt-3 text-lg font-semibold group-hover:underline">{b.title}</p>{b.subtitle && <p className="text-muted">{b.subtitle}</p>}
                                            </BannerLink>
                                        ))}
                                    </div>
                                </section>
                            )}
                            <RecentlyViewed />
                        </>
                    )}
                </Catalog>
                <Facts />
                <Newsletter />
            </div>
        </>
    );
};

export default Home;
