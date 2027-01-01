import { useCallback, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useShop } from '../context/ShopContext';
import { usePageTitle } from '../context/PageTitle';
import { useLoad } from '../lib/useLoad';
import { useSignedIn } from '../lib/useSignedIn';
import { verifyStripe } from '../services/orderApi';
import { ErrorState, Spinner } from '../components/ui';

// Stripe sends the customer back here after its payment page.
const Verify = () => {
    usePageTitle('Checking payment');
    const ready = useSignedIn();
    const navigate = useNavigate();
    const { loadCart } = useShop();
    const [params] = useSearchParams();
    const orderId = params.get('orderId');
    const check = useCallback(() => verifyStripe({ orderId }), [orderId]);
    const { data, error, reload } = useLoad(check, ready);

    useEffect(() => {
        if (!data) return;
        loadCart();
        if (data.paid) navigate(`/order/success/${orderId}`, { replace: true });
        else { toast.info('Payment not finished. Your bag is still here.'); navigate('/cart', { replace: true }); }
    }, [data, orderId, navigate, loadCart]);

    if (error) return <ErrorState message={error} onRetry={reload} />;
    return <div role="status" className="flex flex-col items-center gap-5 py-28 text-lg text-muted"><Spinner className="h-10 w-10 text-indigo-600" />Checking your payment</div>;
};

export default Verify;
