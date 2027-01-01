import { ScrollView, Share, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useShop } from '../context/ShopContext';
import { fetchLoyaltySummary } from '../lib/services';
import { useLoad } from '../lib/useLoad';
import { money, shortDate } from '../lib/checkout';
import { WEB_STORE_URL } from '../lib/config';
import { colors, radius } from '../lib/theme';
import { Button, EmptyState, ErrorState, Loading, T } from '../components/ui';

const REASONS = {
    order_earned: 'From an order', order_redeemed: 'Spent on an order', order_cancelled_refund: 'Back from a cancelled order',
    referral_signup_bonus: 'Welcome bonus', referral_bonus: 'A friend ordered', admin_adjustment: 'Added by the store',
};

export default function PointsScreen() {
    const router = useRouter();
    const { user, authReady } = useShop();
    const { data, error, reload } = useLoad(fetchLoyaltySummary, Boolean(user));

    if (authReady && !user) return <EmptyState icon="gift-outline" title="Sign in to see your points" actionTitle="Sign in" onAction={() => router.push('/login')} />;
    if (error && !data) return <ErrorState message={error} onRetry={reload} />;
    if (!data || !user) return <Loading rows={2} />;

    const invite = () => Share.share({ message: `Shop clothes with me at Webfarm's Wear. Use my code ${user.referralCode} when you join: ${WEB_STORE_URL}/login?ref=${user.referralCode}` }).catch(() => {});

    return (
        <ScrollView style={{ backgroundColor: colors.white }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
            <T w="display" size={48} color={colors.indigo}>{data.balance}</T>
            <T size={18}>{data.pointValueInCurrency ? `points, worth ${money(data.balance * data.pointValueInCurrency)}` : 'points'}</T>
            {!!data.pointsPerCurrencyUnit && <T color={colors.muted} style={{ marginTop: 6 }}>You get {Math.round(data.pointsPerCurrencyUnit * 100)} points for every ₹100 you spend. Use them at checkout.</T>}
            {!!user.referralCode && (
                <View style={{ backgroundColor: colors.turmericSoft, borderRadius: radius.photo, padding: 18, marginTop: 24 }}>
                    <T w="semi" size={19}>Invite a friend</T>
                    <T style={{ marginVertical: 6 }}>They get points for joining with your code, and you get points after their first order.</T>
                    <T w="semi" selectable style={{ marginBottom: 12 }}>Your code: {user.referralCode}</T>
                    <Button title="Share my code" onPress={invite} style={{ alignSelf: 'flex-start' }} />
                </View>
            )}
            {data.ledger?.length > 0 && (
                <View style={{ marginTop: 28 }}>
                    <T w="semi" size={19}>History</T>
                    {data.ledger.map((l) => (
                        <View key={l.id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line }}>
                            <View style={{ flex: 1 }}><T>{REASONS[l.reason] || l.reason}</T><T size={14} color={colors.muted}>{shortDate(l.createdAt)}</T></View>
                            <T w="semi" color={l.points > 0 ? colors.leaf : colors.ink}>{l.points > 0 ? '+' : ''}{l.points}</T>
                        </View>
                    ))}
                </View>
            )}
        </ScrollView>
    );
}
