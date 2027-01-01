import { toast } from 'react-toastify';
import { useShop } from '../context/ShopContext';
import { usePageTitle } from '../context/PageTitle';
import { money } from '../constant/checkout';
import { shortDate } from '../lib/dates';
import { useLoad } from '../lib/useLoad';
import { useSignedIn } from '../lib/useSignedIn';
import { fetchLoyaltySummary } from '../services/loyaltyApi';
import { RowsSkeleton } from '../components/Skeletons';
import { Button, ErrorState } from '../components/ui';

const REASONS = {
    order_earned: 'From an order', order_redeemed: 'Spent on an order', order_cancelled_refund: 'Back from a cancelled order',
    referral_signup_bonus: 'Welcome bonus', referral_bonus: 'A friend ordered', admin_adjustment: 'Added by the store',
};

const Points = () => {
    usePageTitle('Points');
    const ready = useSignedIn();
    const { user } = useShop();
    const { data, error, reload } = useLoad(fetchLoyaltySummary, ready);
    if (error) return <ErrorState message={error} onRetry={reload} />;
    if (!data || !user) return <div className="page pt-6"><RowsSkeleton count={2} /></div>;

    const link = `${window.location.origin}/login?ref=${user.referralCode}`;
    const invite = async () => {
        try {
            if (navigator.share) await navigator.share({ text: 'Shop clothes with me', url: link });
            else { await navigator.clipboard.writeText(link); toast.success('Link copied'); }
        } catch {
            // They closed the share panel.
        }
    };

    return (
        <div className="page max-w-2xl space-y-9 pt-6 md:pt-10">
            <div><p className="display text-5xl text-indigo-600">{data.balance}</p><p className="mt-1 text-lg">points, worth {money(data.balance * data.pointValueInCurrency)}</p>{data.pointsPerCurrencyUnit > 0 && <p className="mt-2 text-muted">You get {Math.round(data.pointsPerCurrencyUnit * 100)} {Math.round(data.pointsPerCurrencyUnit * 100) === 1 ? 'point' : 'points'} for every ₹100 you spend. Use them at checkout.</p>}</div>
            {user.referralCode && <div className="rounded-swatch bg-turmeric-50 p-5"><h2 className="text-xl font-semibold">Invite a friend</h2><p className="mt-1">They get points for joining with your link, and you get points after their first order.</p><p className="mt-3 font-semibold">Your code: <span className="select-all">{user.referralCode}</span></p><Button onClick={invite} className="mt-4">Share my link</Button></div>}
            <section>
                <h2 className="mb-2 text-xl font-semibold">History</h2>
                {data.ledger.length === 0 ? <p className="text-muted">Your first points come with your first order.</p> : (
                    <ul className="divide-y divide-line">{data.ledger.map((l) => <li key={l.id} className="flex items-center justify-between py-3"><span>{REASONS[l.reason] || 'Points'}<span className="block text-sm text-muted">{shortDate(l.createdAt)}</span></span><span className={`price font-semibold ${l.points > 0 ? 'text-leaf-700' : ''}`}>{l.points > 0 ? '+' : ''}{l.points}</span></li>)}</ul>
                )}
            </section>
        </div>
    );
};

export default Points;
