import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { listingImage } from '../lib/productImage';
import { discountPercent } from '../constant/checkout';
import { useAddSheet } from './AddSheet';
import Icon from './Icon';
import { Price, Stars } from './ui';

export const ProductPhoto = ({ product, src, className = '', eager = false }) => (
    <img
        src={listingImage(src || product?.images?.[0]) || '/placeholder-product.svg'} alt={product?.name || ''}
        loading={eager ? 'eager' : 'lazy'} decoding="async"
        onError={(e) => { if (!e.currentTarget.src.endsWith('/placeholder-product.svg')) e.currentTarget.src = '/placeholder-product.svg'; }}
        className={`h-full w-full object-cover ${className}`}
    />
);

const ProductCard = ({ product, eager }) => {
    const { isWishlisted, toggleWishlist } = useShop();
    const openAddSheet = useAddSheet();
    const saved = isWishlisted(product.id);
    const off = discountPercent(product);
    const soldOut = product.stock === 0;

    return (
        <article className="group relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-swatch bg-cloth">
                <ProductPhoto product={product} eager={eager} className={`transition-transform duration-500 group-hover:scale-[1.03] ${soldOut ? 'opacity-50' : ''}`} />
                {soldOut
                    ? <span className="absolute left-0 top-3 bg-ink px-2.5 py-1 text-sm font-semibold text-white">Sold out</span>
                    : off > 0 && <span className="price absolute left-0 top-3 bg-madder-500 px-2.5 py-1 text-sm font-semibold text-white">{off}% off</span>}
            </div>
            <div className="pt-2.5">
                <h3 className="line-clamp-2 text-[15px] leading-snug md:text-base">
                    {/* The whole card opens the product; the two buttons sit above it. */}
                    <Link to={`/product/${product.id}`} className="after:absolute after:inset-0 after:content-['']">{product.name}</Link>
                </h3>
                <div className="mt-1"><Price product={product} /></div>
                {product.reviewCount > 0 && <div className="mt-1"><Stars value={product.averageRating} count={product.reviewCount} /></div>}
                {!soldOut && product.stock > 0 && product.stock <= 5 && <p className="mt-1 text-sm font-medium text-madder-600">Only {product.stock} left</p>}
            </div>
            <button
                type="button" onClick={() => toggleWishlist(product)} aria-pressed={saved} aria-label={saved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
                className={`absolute right-2 top-2 grid h-10 w-10 place-items-center rounded-full bg-white/95 ${saved ? 'text-madder-500' : 'text-ink'}`}
            >
                <Icon name="heart" filled={saved} className="h-5 w-5" />
            </button>
            {!soldOut && (
                <div className="pointer-events-none absolute inset-x-0 top-0 aspect-[4/5]">
                    <button
                        type="button" onClick={() => openAddSheet(product)} aria-label={`Add ${product.name} to bag`}
                        className="pointer-events-auto absolute bottom-2 right-2 grid h-10 w-10 place-items-center rounded-full bg-indigo-600 text-white hover:bg-indigo-700"
                    >
                        <Icon name="plus" className="h-5 w-5" />
                    </button>
                </div>
            )}
        </article>
    );
};

export default ProductCard;

export const ProductGrid = ({ products }) => (
    <div className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 md:gap-x-5 md:gap-y-10 lg:grid-cols-4">
        {products.map((p, i) => <ProductCard key={p.id} product={p} eager={i < 4} />)}
    </div>
);

// One row that slides sideways on phones and tablets.
export const ProductRail = ({ products }) => (
    <div className="rail -mx-4 scroll-px-4 px-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:gap-5 lg:-mx-10 lg:scroll-px-10 lg:px-10">
        {products.map((p) => <div key={p.id} className="w-[43vw] max-w-[260px] md:w-[30vw] lg:w-[22%] lg:max-w-none"><ProductCard product={p} /></div>)}
    </div>
);
