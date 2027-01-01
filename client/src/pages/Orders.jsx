import { Link } from 'react-router-dom';
import { usePageTitle } from '../context/PageTitle';
import { money } from '../constant/checkout';
import { shortDate } from '../lib/dates';
import { useLoad } from '../lib/useLoad';
import { useSignedIn } from '../lib/useSignedIn';
import { fetchMyOrders } from '../services/orderApi';
import { StatusTag } from '../components/OrderTracker';
import { ProductPhoto } from '../components/ProductCard';
import { RowsSkeleton } from '../components/Skeletons';
import { Button, Empty, ErrorState } from '../components/ui';

const Orders = () => {
    usePageTitle('My orders');
    const ready = useSignedIn();
    const { data: orders, error, reload } = useLoad(fetchMyOrders, ready);

    if (error) return <ErrorState message={error} onRetry={reload} />;
    if (!orders) return <div className="page pt-6"><RowsSkeleton /></div>;
    if (!orders.length) return <Empty icon="box" title="No orders yet" action={<Button to="/shop">Start shopping</Button>}>When you order something you can follow it from here.</Empty>;

    return (
        <div className="page max-w-3xl pt-3 md:pt-10">
            <h2 className="display mb-4 hidden text-4xl md:block">My orders</h2>
            <ul className="divide-y divide-line">
                {orders.map((order) => {
                    const count = order.items.reduce((n, i) => n + i.quantity, 0);
                    return (
                        <li key={order.id} className="relative py-5">
                            <div className="flex items-center justify-between gap-3"><StatusTag status={order.status} /><span className="text-sm text-muted">{shortDate(order.createdAt)}</span></div>
                            <div className="mt-3 flex items-center gap-4">
                                <div className="flex -space-x-9">
                                    {order.items.slice(0, 3).map((item) => <div key={item.id} className="h-24 w-[76px] shrink-0 overflow-hidden rounded-swatch border-2 border-white bg-cloth"><ProductPhoto product={{ name: item.name, images: item.product?.images }} /></div>)}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <Link to={`/orders/${order.id}`} className="line-clamp-2 font-medium after:absolute after:inset-0">{order.items[0]?.name}{order.items.length > 1 && ` and ${order.items.length - 1} more`}</Link>
                                    <p className="price mt-1 text-[15px] text-muted">{money(order.amount)} for {count} {count === 1 ? 'item' : 'items'}</p>
                                    {!order.payment && order.paymentMethod !== 'COD' && order.status !== 'CANCELLED' && <p className="mt-1 text-sm font-medium text-madder-600">Payment not finished</p>}
                                </div>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};

export default Orders;
