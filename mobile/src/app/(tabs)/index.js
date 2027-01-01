import { useEffect, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../../context/ShopContext';
import { fetchBanners } from '../../lib/services';
import ProductGrid from '../../components/ProductGrid';
import Logo from '../../components/Logo';
import { Button, EmptyState, Loading, SectionTitle } from '../../components/ui';
import { colors, radius } from '../../lib/theme';

// Home screen: hero banner, categories, latest collection and best sellers,
// like client/src/pages/Home.jsx.
export default function HomeScreen() {
    const router = useRouter();
    const { products, productsLoaded, productsError, loadProducts, user } = useShop();
    const [heroes, setHeroes] = useState([]);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchBanners('HERO').then(setHeroes).catch(() => {});
    }, []);

    const latest = useMemo(() => products.slice(0, 10), [products]);
    const bestsellers = useMemo(() => products.filter((p) => p.bestseller).slice(0, 6), [products]);
    const categories = useMemo(() => [...new Set(products.map((p) => p.category))].filter(Boolean), [products]);

    const onRefresh = async () => {
        setRefreshing(true);
        await loadProducts();
        fetchBanners('HERO').then(setHeroes).catch(() => {});
        setRefreshing(false);
    };

    const hero = heroes[0];

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper }} edges={['top']}>
            <View style={styles.topBar}>
                <Logo />
                <Pressable onPress={() => router.push('/shop')} hitSlop={10}>
                    <Ionicons name="search" size={22} color={colors.ink} />
                </Pressable>
            </View>
            <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}>
                <View style={styles.hero}>
                    {hero?.imageUrl ? (
                        <Image source={hero.imageUrl} style={StyleSheet.absoluteFill} contentFit="cover" />
                    ) : null}
                    <View style={styles.heroShade} />
                    <View style={styles.heroText}>
                        <Text style={styles.heroKicker}>{user ? `Hello, ${user.name?.split(' ')[0]}` : 'NEW SEASON'}</Text>
                        <Text style={styles.heroTitle}>{hero?.title || 'Latest Arrivals'}</Text>
                        {!!hero?.subtitle && <Text style={styles.heroSub}>{hero.subtitle}</Text>}
                        <Button
                            title={hero?.ctaLabel || 'Shop now'}
                            variant="gold"
                            onPress={() => router.push('/shop')}
                            style={{ marginTop: 14, alignSelf: 'flex-start', height: 42 }}
                        />
                    </View>
                </View>

                {categories.length > 0 && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                        {categories.map((c) => (
                            <Pressable key={c} style={styles.chip} onPress={() => router.push({ pathname: '/shop', params: { category: c } })}>
                                <Text style={styles.chipText}>{c}</Text>
                            </Pressable>
                        ))}
                    </ScrollView>
                )}

                <View style={styles.trust}>
                    {[
                        ['swap-horizontal', 'Easy exchange'],
                        ['shield-checkmark', 'Quality checked'],
                        ['headset', '24/7 support'],
                    ].map(([icon, label]) => (
                        <View key={label} style={styles.trustItem}>
                            <Ionicons name={icon} size={20} color={colors.accentDark} />
                            <Text style={styles.trustText}>{label}</Text>
                        </View>
                    ))}
                </View>

                {!productsLoaded ? (
                    <Loading text="Loading the collection…" />
                ) : productsError ? (
                    <EmptyState icon="cloud-offline-outline" title="Couldn't reach the store" message={productsError} actionTitle="Try again" onAction={onRefresh} />
                ) : (
                    <>
                        <SectionTitle first="LATEST" second="COLLECTION" style={styles.section} />
                        <ProductGrid products={latest} />
                        {bestsellers.length > 0 && (
                            <>
                                <SectionTitle first="BEST" second="SELLERS" style={styles.section} />
                                <ProductGrid products={bestsellers} />
                            </>
                        )}
                        <Button title="View all products" variant="outline" onPress={() => router.push('/shop')} style={{ marginHorizontal: 16, marginBottom: 28 }} />
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10 },
    hero: {
        height: 240, marginHorizontal: 16, borderRadius: radius.xl, overflow: 'hidden',
        backgroundColor: colors.navy, justifyContent: 'flex-end',
    },
    heroShade: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(8,13,24,0.45)' },
    heroText: { padding: 20 },
    heroKicker: { color: colors.accent, fontSize: 12, letterSpacing: 2, fontWeight: '600' },
    heroTitle: { color: '#fff', fontSize: 28, fontWeight: '700', marginTop: 6 },
    heroSub: { color: '#E5E7EB', fontSize: 14, marginTop: 4 },
    chips: { paddingHorizontal: 16, paddingVertical: 16, gap: 8 },
    chip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 20, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
    chipText: { color: colors.ink, fontSize: 13, fontWeight: '500' },
    trust: { flexDirection: 'row', justifyContent: 'space-around', marginHorizontal: 16, marginBottom: 8, paddingVertical: 12, backgroundColor: colors.accentSoft, borderRadius: radius.lg },
    trustItem: { alignItems: 'center' },
    trustText: { fontSize: 11, color: colors.ink, marginTop: 4 },
    section: { paddingHorizontal: 16, marginTop: 18 },
});
