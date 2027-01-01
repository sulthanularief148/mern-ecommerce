import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../../context/ShopContext';
import { fetchAccountStats, fetchLoyaltySummary } from '../../lib/services';
import { Button, Card } from '../../components/ui';
import Logo from '../../components/Logo';
import { WEB_STORE_URL } from '../../lib/config';
import { colors, radius } from '../../lib/theme';

// The policy pages live on the web store, so the app opens them in an
// in-app browser instead of copying all that text.
const POLICIES = [
    ['Shipping policy', '/shipping-policy'],
    ['Return policy', '/return-policy'],
    ['Cancellation policy', '/cancellation-policy'],
    ['Privacy policy', '/privacy-policy'],
    ['Terms and conditions', '/terms'],
    ['FAQ', '/faq'],
];

export default function AccountScreen() {
    const router = useRouter();
    const { user, logout } = useShop();
    const [stats, setStats] = useState(null);
    const [points, setPoints] = useState(null);

    useFocusEffect(
        useCallback(() => {
            if (!user) return;
            fetchAccountStats().then(setStats).catch(() => {});
            fetchLoyaltySummary().then((d) => setPoints(d.balance)).catch(() => {});
        }, [user])
    );

    const openPage = (path) => WebBrowser.openBrowserAsync(`${WEB_STORE_URL}${path}`);

    const onLogout = () => {
        Alert.alert('Log out?', 'You can log back in any time.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Log out', style: 'destructive', onPress: logout },
        ]);
    };

    return (
        <ScrollView style={{ backgroundColor: colors.paper }} contentContainerStyle={{ padding: 16 }}>
            {user ? (
                <Card style={styles.profile}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{user.name?.[0]?.toUpperCase() || '?'}</Text>
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={styles.name}>{user.name}</Text>
                        <Text style={styles.email}>{user.email}</Text>
                    </View>
                </Card>
            ) : (
                <Card style={{ alignItems: 'center', paddingVertical: 28 }}>
                    <Logo />
                    <Text style={[styles.email, { marginTop: 12, textAlign: 'center' }]}>
                        Log in to see your orders, wishlist and points.
                    </Text>
                    <Button title="Log in" onPress={() => router.push('/login')} style={{ marginTop: 16, alignSelf: 'stretch' }} />
                    <Button title="Create account" variant="outline" onPress={() => router.push('/register')} style={{ marginTop: 10, alignSelf: 'stretch' }} />
                </Card>
            )}

            {user && (
                <View style={styles.stats}>
                    <Stat label="Orders" value={stats?.orders ?? '-'} />
                    <Stat label="Reviews" value={stats?.reviews ?? '-'} />
                    <Stat label="Points" value={points ?? user.loyaltyPoints ?? 0} />
                </View>
            )}

            {user?.referralCode && (
                <Card style={{ marginTop: 12 }}>
                    <Text style={styles.small}>Your referral code</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                        <Text style={styles.code}>{user.referralCode}</Text>
                        <Pressable
                            style={{ marginLeft: 'auto' }}
                            onPress={() => Share.share({ message: `Shop at Webfarm's Wear with my referral code ${user.referralCode}: ${WEB_STORE_URL}` })}
                        >
                            <Text style={styles.link}>Share</Text>
                        </Pressable>
                    </View>
                </Card>
            )}

            {user && (
                <Card style={styles.menu}>
                    <MenuItem icon="receipt-outline" label="My orders" onPress={() => router.push('/orders')} />
                    <MenuItem icon="heart-outline" label="Wishlist" onPress={() => router.push('/wishlist')} />
                    <MenuItem icon="person-outline" label="Edit profile and password" onPress={() => router.push('/profile')} last />
                </Card>
            )}

            <Card style={styles.menu}>
                <MenuItem icon="chatbubble-ellipses-outline" label="Contact us" onPress={() => router.push('/contact')} />
                {POLICIES.map(([label, path], i) => (
                    <MenuItem key={path} icon="document-text-outline" label={label} onPress={() => openPage(path)} last={i === POLICIES.length - 1} />
                ))}
            </Card>

            {user && <Button title="Log out" variant="outline" icon="log-out-outline" onPress={onLogout} style={{ marginTop: 16, marginBottom: 32 }} />}
        </ScrollView>
    );
}

function Stat({ label, value }) {
    return (
        <View style={styles.stat}>
            <Text style={styles.statValue}>{String(value)}</Text>
            <Text style={styles.small}>{label}</Text>
        </View>
    );
}

function MenuItem({ icon, label, onPress, last }) {
    return (
        <Pressable onPress={onPress} style={[styles.menuItem, !last && styles.menuBorder]}>
            <Ionicons name={icon} size={20} color={colors.accentDark} />
            <Text style={styles.menuText}>{label}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    profile: { flexDirection: 'row', alignItems: 'center' },
    avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' },
    avatarText: { color: colors.accent, fontSize: 22, fontWeight: '700' },
    name: { fontSize: 17, fontWeight: '700', color: colors.ink },
    email: { fontSize: 13, color: colors.muted, marginTop: 2 },
    stats: { flexDirection: 'row', marginTop: 12, gap: 10 },
    stat: { flex: 1, backgroundColor: colors.white, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 12, alignItems: 'center' },
    statValue: { fontSize: 16, fontWeight: '700', color: colors.ink },
    small: { fontSize: 12, color: colors.muted },
    code: { fontSize: 18, fontWeight: '700', letterSpacing: 2, color: colors.ink },
    link: { color: colors.accentDark, fontWeight: '600' },
    menu: { marginTop: 12, paddingVertical: 4, paddingHorizontal: 12 },
    menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
    menuBorder: { borderBottomWidth: 1, borderBottomColor: colors.faint },
    menuText: { flex: 1, marginLeft: 12, fontSize: 15, color: colors.ink },
});
