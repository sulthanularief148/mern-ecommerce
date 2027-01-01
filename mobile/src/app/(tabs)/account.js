import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useShop } from '../../context/ShopContext';
import { fetchLoyaltySummary } from '../../lib/services';
import { money } from '../../lib/checkout';
import { openPage } from '../../lib/openLink';
import { colors } from '../../lib/theme';
import Fabric from '../../components/Fabric';
import { Button, Loading, MenuRow, T } from '../../components/ui';

// The policy pages live on the web store, so the app opens them in an
// in-app browser instead of copying all that text.
const PAGES = [['Help and FAQ', '/faq'], ['Shipping', '/shipping-policy'], ['Returns and refunds', '/return-policy'], ['Cancellation', '/cancellation-policy'], ['Privacy', '/privacy-policy'], ['Terms', '/terms']];

export default function AccountScreen() {
    const router = useRouter();
    const { user, authReady, logout, showToast } = useShop();
    const [points, setPoints] = useState(null);

    useFocusEffect(useCallback(() => {
        if (user) fetchLoyaltySummary().then(setPoints).catch(() => {});
    }, [user]));

    if (!authReady) return <Loading rows={2} />;

    const onLogout = () => Alert.alert('Sign out?', 'Your bag and orders stay in your account.', [
        { text: 'Stay', style: 'cancel' },
        { text: 'Sign out', style: 'destructive', onPress: async () => { await logout(); showToast('You are signed out'); } },
    ]);

    return (
        <ScrollView style={{ backgroundColor: colors.white }} contentContainerStyle={{ padding: 16, paddingBottom: 36 }}>
            <Fabric weave="indigo" tooth={10} style={{ padding: 16, paddingVertical: 20 }}>
                {user ? (
                    <View style={styles.card}>
                        <View style={{ flex: 1 }}><T w="display" size={20}>{user.name}</T><T size={15} color={colors.muted} numberOfLines={1}>{user.email}</T></View>
                        {points && <View style={{ alignItems: 'flex-end' }}><T w="display" size={22} color={colors.indigo}>{points.balance}</T><T size={14} color={colors.muted}>{points.pointValueInCurrency ? `points, worth ${money(points.balance * points.pointValueInCurrency)}` : 'points'}</T></View>}
                    </View>
                ) : (
                    <View style={[styles.card, { flexDirection: 'column', alignItems: 'stretch', gap: 0 }]}>
                        <T w="display" size={21}>Your account</T>
                        <T style={{ marginTop: 4, marginBottom: 14 }}>Sign in to follow orders, save clothes and collect points.</T>
                        <Button title="Sign in" onPress={() => router.push('/login')} />
                        <Button title="Create account" variant="quiet" onPress={() => router.push('/register')} style={{ marginTop: 10 }} />
                    </View>
                )}
            </Fabric>

            {user && (
                <View style={{ marginTop: 26 }}>
                    <T w="semi" size={18}>Shopping</T>
                    <MenuRow icon="cube-outline" title="My orders" note="Track, cancel, return or buy again" onPress={() => router.push('/orders')} />
                    <MenuRow icon="location-outline" title="Addresses" onPress={() => router.push('/addresses')} />
                    <MenuRow icon="gift-outline" title="Points and invite a friend" onPress={() => router.push('/points')} />
                    <MenuRow icon="person-outline" title="Name and password" onPress={() => router.push('/profile')} last />
                </View>
            )}
            <View style={{ marginTop: 26 }}>
                <T w="semi" size={18}>Help</T>
                <MenuRow icon="chatbubble-outline" title="Contact us" onPress={() => router.push('/contact')} />
                {PAGES.map(([title, path], i) => <MenuRow key={path} icon={path === '/faq' ? 'help-circle-outline' : 'document-text-outline'} title={title} onPress={() => openPage(path)} last={i === PAGES.length - 1} />)}
            </View>
            {user && <Button title="Sign out" variant="quiet" onPress={onLogout} style={{ marginTop: 20 }} />}
        </ScrollView>
    );
}

const styles = StyleSheet.create({ card: { backgroundColor: colors.white, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 } });
