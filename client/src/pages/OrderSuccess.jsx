import { useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { usePageTitle } from '../context/PageTitle';
import { estimatedDeliveryDate, money } from '../constant/checkout';
import { useLoad } from '../lib/useLoad';
import { useSignedIn } from '../lib/useSignedIn';
import { fetchMyOrder } from '../services/orderApi';
import Fabric from '../components/Fabric';
import Icon from '../components/Icon';
import { Button } from '../components/ui';

const OrderSuccess = () => {
    usePageTitle('Order placed');
    const { id } = useParams();
    const { user } = useShop();
    const ready = useSignedIn();
    const { data: order } = useLoad(useCallback(() => fetchMyOrder(id), [id]), ready);
    return (
        <div>
            <Fabric weave="leaf" scale={1.1} teeth={24} depth={8} top={false} className="grid h-44 place-items-center md:h-56"><span className="grid h-20 w-20 animate-pop place-items-center rounded-full bg-white text-leaf-600"><Icon name="check" className="h-11 w-11" /></span></Fabric>
            <div className="mx-auto max-w-md px-5 pt-7 text-center">
                <h2 className="display text-3xl">Thank you{user ? `, ${user.name.split(' ')[0]}` : ''}</h2>
                <p className="mt-2 text-lg">Your order is placed{order ? ` and should reach you ${estimatedDeliveryDate(order.deliveryMethod)}` : ''}.</p>
                <dl className="my-6 rounded-swatch bg-cloth p-4 text-left">
                    <div className="flex justify-between py-1"><dt className="text-muted">Order number</dt><dd className="font-semibold">{id.slice(0, 8).toUpperCase()}</dd></div>
                    {order && <div className="flex justify-between py-1"><dt className="text-muted">{order.payment ? 'Paid' : 'To pay on delivery'}</dt><dd className="price font-semibold">{money(order.amount)}</dd></div>}
                </dl>
                <div className="space-y-3"><Button to={`/orders/${id}`} className="w-full">Follow this order</Button><Button to="/shop" variant="quiet" className="w-full">Keep shopping</Button></div>
            </div>
        </div>
    );
};

export default OrderSuccess;
