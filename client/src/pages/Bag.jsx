import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { usePageTitle } from '../context/PageTitle';
import { estimateTotals, money } from '../constant/checkout';
import CouponBox from '../components/CouponBox';
import Icon from '../components/Icon';
import Totals from '../components/Totals';
import { ProductPhoto, ProductRail } from '../components/ProductCard';
import { RowsSkeleton } from '../components/Skeletons';
import { Button, Empty, Price, Quantity, SectionHead } from '../components/ui';

const FreeDelivery = ({ amount, threshold }) => {
    const left = threshold - amount;
    if (!threshold) return null;
    return (
        <div className="rounded-swatch bg-turmeric-50 p-4">
            <p className="font-medium">{left > 0 ? <>Add {money(left)} more for free delivery</> : 'Your delivery is free'}</p>
            <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-turmeric-100"><div className="h-full rounded-full bg-turmeric-400 transition-[width] duration-500" style={{ width: `${Math.min(100, (amount / threshold) * 100)}%` }} /></div>
        </div>
    );
};

const Bag = () => {
    usePageTitle('Bag');
    const { cartItems, cartCount, cartAmount, updateQuantity, appliedCoupon, settings, deliveryMethod, products, status, user, toggleWishlist, isWishlisted } = useShop();
    const totals = estimateTotals({ subtotal: cartAmount, discountAmount: appliedCoupon?.discountAmount || 0, deliveryMethod, storeSettings: settings });

    if (!cartItems.length) {
        if (status === 'loading' && !user) return <div className="page pt-5"><RowsSkeleton count={2} /></div>;
        const ideas = products.filter((p) => p.stock !== 0).slice(0, 8);
        return (
            <div className="page">
                <Empty icon="bag" title="Your bag is empty" action={<Button to="/shop">Start shopping</Button>}>Things you add will wait for you here.</Empty>
                {ideas.length > 1 && <section><SectionHead title="You might like" /><ProductRail products={ideas} /></section>}
            </div>
        );
    }

    const short = cartItems.some((i) => typeof i.product.stock === 'number' && i.quantity > i.product.stock);

    return (
        <div className="page pt-4 md:pt-10">
            <h2 className="display mb-6 hidden text-4xl md:block">Your bag</h2>
            <div className="lg:grid lg:grid-cols-[1fr_380px] lg:gap-14">
                <div>
                    <FreeDelivery amount={totals.subtotal - totals.discountAmount} threshold={totals.freeShippingThreshold} />
                    <ul className="divide-y divide-line">
                        {cartItems.map((item) => (
                            <li key={item.id} className="flex gap-4 py-5">
                                <Link to={`/product/${item.productId}`} className="h-32 w-[102px] shrink-0 overflow-hidden rounded-swatch bg-cloth"><ProductPhoto product={item.product} /></Link>
                                <div className="flex min-w-0 flex-1 flex-col">
                                    <div className="flex items-start gap-2">
                                        <Link to={`/product/${item.productId}`} className="line-clamp-2 flex-1 font-medium hover:underline">{item.product.name}</Link>
                                        <button type="button" aria-label={`Remove ${item.product.name}`} onClick={() => updateQuantity(item, 0)} className="-mr-2 -mt-2 grid h-10 w-10 shrink-0 place-items-center text-muted hover:text-madder-600"><Icon name="trash" className="h-5 w-5" /></button>
                                    </div>
                                    <p className="text-[15px] text-muted">Size {item.size}</p>
                                    <div className="mt-1"><Price product={item.product} /></div>
                                    {item.quantity > (item.product.stock ?? Infinity) && <p className="mt-1 text-sm font-medium text-madder-600">{item.product.stock === 0 ? 'Sold out. Please remove it.' : `Only ${item.product.stock} left. Please lower the quantity.`}</p>}
                                    <div className="mt-auto flex items-center justify-between pt-2">
                                        <Quantity value={item.quantity} onChange={(q) => updateQuantity(item, q)} max={Math.max(item.product.stock ?? 99, 1)} label={`Quantity of ${item.product.name}`} />
                                        {user && !isWishlisted(item.productId) && <button type="button" onClick={() => { toggleWishlist(item.product); updateQuantity(item, 0); }} className="py-2 text-[15px] font-medium text-indigo-600">Save for later</button>}
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="space-y-5 border-t border-line pt-5 lg:sticky lg:top-24 lg:self-start lg:border-0 lg:pt-0">
                    <CouponBox />
                    <Totals totals={totals} coupon={appliedCoupon?.code} />
                    <Button to="/checkout" className={`hidden w-full md:inline-flex ${short ? 'pointer-events-none opacity-50' : ''}`}>Checkout</Button>
                </div>
            </div>
            {/* Sits just above the tab bar on phones, always in reach. */}
            <div className="h-16 md:hidden" />
            <div className="above-tabs fixed inset-x-0 z-20 bg-white shadow-bar md:hidden">
                <div className="flex items-center gap-4 px-4 py-2.5">
                    <div><p className="price text-lg font-bold leading-tight">{money(totals.total)}</p><p className="text-sm text-muted">{cartCount} {cartCount === 1 ? 'item' : 'items'}</p></div>
                    <Button to="/checkout" className={`flex-1 ${short ? 'pointer-events-none opacity-50' : ''}`}>Checkout</Button>
                </div>
            </div>
        </div>
    );
};

export default Bag;
