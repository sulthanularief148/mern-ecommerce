import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../../context/ShopContext';
import { discountPercent, FREE_SHIPPING_THRESHOLD, money } from '../../lib/checkout';
import { openLink } from '../../lib/openLink';
import { colors, radius } from '../../lib/theme';
import Fabric, { weaveFor } from '../../components/Fabric';
import Logo from '../../components/Logo';
import ProductGrid, { GridSkeleton, ProductRail } from '../../components/ProductGrid';
import Thumb from '../../components/Thumb';
import { Button, ErrorState, Heading, T } from '../../components/ui';

function Banner({ banner, width, height, style }) {
    return (
        <Pressable onPress={() => openLink(banner.linkUrl)} disabled={!banner.linkUrl} style={[{ width, height, backgroundColor: colors.indigo, overflow: 'hidden', justifyContent: 'flex-end' }, style]}>
            <Image source={banner.imageUrl} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(18,21,63,0.38)' }]} />
            <View style={{ padding: 20 }}>
                <T w="display" size={30} color={colors.white}>{banner.title}</T>
                {!!banner.subtitle && <T color={colors.white} style={{ marginTop: 4 }}>{banner.subtitle}</T>}
                {!!banner.linkUrl && <View style={styles.bannerButton}><T w="semi" color={colors.indigo}>{banner.ctaLabel || 'Shop now'}</T></View>}
            </View>
        </Pressable>
    );
}

// What the app opens with until a banner is added in the admin panel: Madras
// cloth with the newest pieces laid on it.
function ClothHero({ products }) {
    const router = useRouter();
    const pieces = products.filter((p) => p.images?.[0]).slice(0, 3);
    return (
        <Fabric weave="indigo" scale={1.6} tooth={18} top={false} style={{ padding: 16, paddingBottom: 30 }}>
            <View style={styles.label}>
                <T w="display" size={31} color={colors.indigo}>Everyday clothes for the whole family</T>
                <T style={{ marginTop: 6 }}>{'Shirts, dresses and kids’ wear, delivered to your door across India.'}</T>
                <Button title="Shop new arrivals" onPress={() => router.push('/shop?sort=newest')} style={{ marginTop: 14, alignSelf: 'flex-start' }} />
            </View>
            {pieces.length > 0 && (
                <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
                    {pieces.map((p) => <Pressable key={p.id} onPress={() => router.push(`/product/${p.id}`)} accessibilityLabel={p.name} style={styles.piece}><Thumb src={p.images[0]} width={92} /></Pressable>)}
                </View>
            )}
        </Fabric>
    );
}

// Home screen, like client/src/pages/Home.jsx: banner, categories, sale, new
// arrivals, best sellers and collections.
export default function HomeScreen() {
    const router = useRouter();
    const { width } = useWindowDimensions();
    const { products, banners, collections, categories, settings, returnDays, status, loadError, loadCatalog } = useShop();
    const [refreshing, setRefreshing] = useState(false);

    const newest = useMemo(() => [...products].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), [products]);
    const onSale = useMemo(() => products.filter((p) => discountPercent(p) > 0 && p.stock !== 0).sort((a, b) => discountPercent(b) - discountPercent(a)).slice(0, 10), [products]);
    const best = products.filter((p) => p.bestseller).slice(0, 10);
    const sets = collections.map((c) => ({ ...c, count: products.filter((p) => p.collectionName === c.name).length })).filter((c) => c.count > 0);
    const hero = banners.filter((b) => b.slot === 'HERO');
    const promo = banners.find((b) => b.slot === 'PROMO');

    const onRefresh = async () => {
        setRefreshing(true);
        await loadCatalog();
        setRefreshing(false);
    };

    const facts = [
        ['car-outline', `Free delivery over ${money(settings?.freeShippingThreshold ?? FREE_SHIPPING_THRESHOLD)}`, 'Arrives in 4 to 6 working days'],
        settings?.paymentMethods?.cod !== false && ['cash-outline', 'Cash on delivery', 'Pay when it reaches you'],
        ['refresh-outline', `${returnDays} days to return`, 'Or swap it for another size'],
    ].filter(Boolean);

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }} edges={['top']}>
            <View style={styles.top}><Logo /></View>
            <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.indigo]} tintColor={colors.indigo} />}>
                <Pressable onPress={() => router.push('/shop?focus=1')} accessibilityRole="search" style={styles.search}><Ionicons name="search" size={19} color={colors.muted} /><T color={colors.muted}>{'Search shirts, dresses, kids’ wear'}</T></Pressable>
                {hero.length > 0
                    ? <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>{hero.map((b) => <Banner key={b.id} banner={b} width={width} height={Math.min(width * 1.1, 480)} />)}</ScrollView>
                    : <ClothHero products={newest} />}

                {status === 'loading' ? <View style={{ marginTop: 28 }}><GridSkeleton /></View> : status === 'error' ? <ErrorState message={loadError} onRetry={loadCatalog} /> : products.length === 0 ? (
                    <View style={{ padding: 40, alignItems: 'center' }}><T w="semi" size={19}>New clothes are on the way</T><T color={colors.muted} style={{ textAlign: 'center', marginTop: 4 }}>Nothing is up for sale just now. Please come back soon.</T></View>
                ) : (
                    <>
                        <View style={styles.categories}>
                            {categories.map((name, i) => (
                                <Pressable key={name} onPress={() => router.push({ pathname: '/shop', params: { category: name } })} accessibilityRole="link" style={{ width: i === categories.length - 1 && i % 2 === 0 ? width - 32 : Math.floor((width - 44) / 2) }}>
                                    <Fabric weave={weaveFor(name, i)} style={{ height: 112, justifyContent: 'flex-end', padding: 12 }}><View style={styles.categoryName}><T w="display" size={18}>{name}</T></View></Fabric>
                                </Pressable>
                            ))}
                        </View>
                        {onSale.length >= 2 && <View style={styles.part}><Heading title="On sale now" action="See all" onAction={() => router.push('/shop?sale=1')} style={styles.pad} /><ProductRail products={onSale} /></View>}
                        <View style={styles.part}><Heading title="New arrivals" action="See all" onAction={() => router.push('/shop?sort=newest')} style={styles.pad} /><ProductGrid products={newest.slice(0, 8)} /></View>
                        {promo && <Banner banner={promo} width={width - 32} height={210} style={{ marginHorizontal: 16, marginTop: 40, borderRadius: radius.photo }} />}
                        {best.length >= 2 && <View style={styles.part}><Heading title="Best sellers" action="See all" onAction={() => router.push('/shop?best=1')} style={styles.pad} /><ProductRail products={best} /></View>}
                        {sets.length > 0 && (
                            <View style={[styles.part, styles.pad]}>
                                <Heading title="Collections" />
                                {sets.map((c, i) => (
                                    <Pressable key={c.id} onPress={() => router.push({ pathname: '/shop', params: { collection: c.name } })} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 }}>
                                        {c.imageUrl ? <Image source={c.imageUrl} style={{ width: 88, height: 88, borderRadius: radius.photo }} contentFit="cover" /> : <Fabric weave={weaveFor('', i)} tooth={8} style={{ width: 88, height: 88 }} />}
                                        <View style={{ flex: 1 }}><T w="semi" size={18}>{c.name}</T>{!!c.description && <T color={colors.muted}>{c.description}</T>}<T size={14} color={colors.muted}>{c.count} {c.count === 1 ? 'item' : 'items'}</T></View>
                                    </Pressable>
                                ))}
                            </View>
                        )}
                    </>
                )}
                <View style={{ marginHorizontal: 16, marginTop: 40, marginBottom: 32, borderTopWidth: 1, borderTopColor: colors.line }}>
                    {facts.map(([icon, title, note]) => <View key={title} style={styles.fact}><Ionicons name={icon} size={26} color={colors.indigo} /><View><T w="semi">{title}</T><T size={15} color={colors.muted}>{note}</T></View></View>)}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    top: { paddingHorizontal: 16, paddingVertical: 10 },
    search: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 48, borderRadius: 24, backgroundColor: colors.cloth, marginHorizontal: 16, marginBottom: 12, paddingHorizontal: 18 },
    label: { backgroundColor: colors.white, padding: 18, maxWidth: 420 },
    piece: { borderWidth: 4, borderColor: colors.white, borderRadius: radius.photo, backgroundColor: colors.white },
    bannerButton: { backgroundColor: colors.white, borderRadius: radius.button, paddingHorizontal: 20, height: 46, justifyContent: 'center', alignSelf: 'flex-start', marginTop: 14 },
    categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: 16, marginTop: 24 },
    categoryName: { backgroundColor: colors.white, alignSelf: 'flex-start', paddingHorizontal: 11, paddingVertical: 5, marginBottom: 4 },
    part: { marginTop: 40 },
    pad: { paddingHorizontal: 16 },
    fact: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.line },
});
