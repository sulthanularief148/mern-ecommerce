import { useCallback, useMemo, useRef, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../../context/ShopContext';
import { discountPercent } from '../../lib/checkout';
import { colors, fonts } from '../../lib/theme';
import { GridSkeleton, ProductList } from '../../components/ProductGrid';
import { Button, Chip, EmptyState, ErrorState, Option, Sheet, T } from '../../components/ui';

const SORTS = { popular: 'Most popular', newest: 'Newest first', low: 'Price, low to high', high: 'Price, high to low', rating: 'Best rated' };
const ORDER = {
    popular: (a, b) => Number(b.bestseller) - Number(a.bestseller) || (b.reviewCount || 0) - (a.reviewCount || 0),
    newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    rating: (a, b) => (b.averageRating || 0) - (a.averageRating || 0),
};
const NO_FILTERS = { types: [], sizes: [], colours: [], sale: false, stock: false };

// Shop screen: search, category, sort and filters. Other screens open it with
// a choice already made, like /shop?category=Men or /shop?sale=1.
export default function ShopScreen() {
    const params = useLocalSearchParams();
    // A new set of choices from another screen starts the page afresh.
    return <Shop key={JSON.stringify(params)} start={params} />;
}

function Shop({ start }) {
    const router = useRouter();
    const input = useRef(null);
    const { products, categories, status, loadError, loadCatalog } = useShop();
    const [text, setText] = useState('');
    const [category, setCategory] = useState(start.category || '');
    const [collection, setCollection] = useState(start.collection || '');
    const [best, setBest] = useState(Boolean(start.best));
    const [sort, setSort] = useState(SORTS[start.sort] ? start.sort : 'popular');
    const [filters, setFilters] = useState({ ...NO_FILTERS, sale: Boolean(start.sale) });
    const [sheet, setSheet] = useState('');
    const [refreshing, setRefreshing] = useState(false);

    useFocusEffect(useCallback(() => {
        if (!start.focus) return undefined;
        const timer = setTimeout(() => input.current?.focus(), 250);
        return () => clearTimeout(timer);
    }, [start.focus]));

    // Everything in this category, before the filters: the filter panel
    // offers only what is really there.
    const pool = useMemo(() => products.filter((p) => (!category || p.category === category) && (!collection || p.collectionName === collection) && (!best || p.bestseller)), [products, category, collection, best]);
    const choices = useMemo(() => {
        const list = (pick) => [...new Set(pool.flatMap(pick).filter(Boolean))];
        return { types: list((p) => p.subCategory).sort(), sizes: list((p) => p.sizes || []), colours: list((p) => p.color).sort() };
    }, [pool]);

    const shown = useMemo(() => {
        const words = text.trim().toLowerCase().split(/\s+/).filter(Boolean);
        return pool.filter((p) => {
            const all = [p.name, p.category, p.subCategory, p.color, p.fabric, p.occasion].filter(Boolean).join(' ').toLowerCase();
            return words.every((w) => all.includes(w))
                && (!filters.types.length || filters.types.includes(p.subCategory))
                && (!filters.sizes.length || p.sizes?.some((s) => filters.sizes.includes(s)))
                && (!filters.colours.length || filters.colours.includes(p.color))
                && (!filters.sale || discountPercent(p) > 0)
                && (!filters.stock || p.stock !== 0);
        }).sort((a, b) => Number(a.stock === 0) - Number(b.stock === 0) || ORDER[sort](a, b));
    }, [pool, text, filters, sort]);

    const used = filters.types.length + filters.sizes.length + filters.colours.length + Number(filters.sale) + Number(filters.stock);
    const toggle = (key, value) => setFilters((f) => ({ ...f, [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value] }));
    const pick = (c) => { setCategory(c); setCollection(''); setBest(false); setFilters((f) => ({ ...f, types: [], sizes: [], colours: [] })); };
    const clear = () => { setFilters(NO_FILTERS); setText(''); };
    const onRefresh = async () => { setRefreshing(true); await loadCatalog(); setRefreshing(false); };

    const filterPart = (title, key) => choices[key].length > 1 && (
        <View style={{ marginBottom: 20 }}><T w="semi" style={{ marginBottom: 8 }}>{title}</T><View style={styles.wrap}>{choices[key].map((v) => <Chip key={v} title={v} active={filters[key].includes(v)} onPress={() => toggle(key, v)} />)}</View></View>
    );

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }} edges={['top']}>
            <View style={styles.search}>
                <Ionicons name="search" size={19} color={colors.muted} />
                <TextInput ref={input} value={text} onChangeText={setText} placeholder="Search clothes" placeholderTextColor={colors.muted} returnKeyType="search" accessibilityLabel="Search clothes" style={styles.searchInput} />
                {!!text && <Pressable onPress={() => setText('')} hitSlop={10} accessibilityLabel="Clear"><Ionicons name="close-circle" size={20} color={colors.muted} /></Pressable>}
            </View>
            <View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                    {(collection || best) && <Chip title={collection || 'Best sellers'} active onPress={() => pick('')} />}
                    <Chip title="All" active={!category && !collection && !best} onPress={() => pick('')} />
                    {categories.map((c) => <Chip key={c} title={c} active={category === c} onPress={() => pick(c)} />)}
                </ScrollView>
            </View>
            <View style={styles.bar}>
                <T size={15} color={colors.muted} style={{ flex: 1 }}>{status === 'loading' ? 'Loading' : `${shown.length} ${shown.length === 1 ? 'item' : 'items'}`}</T>
                <Pressable onPress={() => setSheet('sort')} hitSlop={8} accessibilityRole="button" style={styles.barButton}><Ionicons name="swap-vertical" size={19} color={colors.ink} /><T w="medium">Sort</T></Pressable>
                <Pressable onPress={() => setSheet('filter')} hitSlop={8} accessibilityRole="button" style={styles.barButton}><Ionicons name="options-outline" size={19} color={colors.ink} /><T w="medium">Filter{used ? ` (${used})` : ''}</T></Pressable>
            </View>

            {status === 'loading' ? <View style={{ paddingTop: 12 }}><GridSkeleton /></View> : status === 'error' ? <ErrorState message={loadError} onRetry={loadCatalog} /> : (
                <ProductList
                    products={shown} style={{ paddingTop: 12 }}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.indigo]} tintColor={colors.indigo} />}
                    ListEmptyComponent={products.length === 0
                        ? <EmptyState icon="shirt-outline" title="New clothes are on the way" message="Nothing is up for sale just now. Please come back soon." actionTitle="Back to home" onAction={() => router.push('/')} />
                        : <EmptyState icon="search-outline" title="Nothing matches" message="Try another word, or clear the filters." actionTitle="Clear all" onAction={clear} />}
                />
            )}

            <Sheet open={sheet === 'sort'} onClose={() => setSheet('')} title="Sort by">{Object.entries(SORTS).map(([key, label]) => <Option key={key} selected={sort === key} onPress={() => { setSort(key); setSheet(''); }}><T>{label}</T></Option>)}</Sheet>
            <Sheet open={sheet === 'filter'} onClose={() => setSheet('')} title="Filter" footer={<View style={{ flexDirection: 'row', gap: 12 }}><Button title="Clear" variant="quiet" onPress={() => setFilters(NO_FILTERS)} style={{ flex: 1 }} /><Button title={`Show ${shown.length}`} onPress={() => setSheet('')} style={{ flex: 2 }} /></View>}>
                <View style={[styles.wrap, { marginBottom: 20 }]}><Chip title="On sale" active={filters.sale} onPress={() => setFilters((f) => ({ ...f, sale: !f.sale }))} /><Chip title="In stock" active={filters.stock} onPress={() => setFilters((f) => ({ ...f, stock: !f.stock }))} /></View>
                {filterPart('Type', 'types')}
                {filterPart('Size', 'sizes')}
                {filterPart('Colour', 'colours')}
            </Sheet>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    search: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 48, borderRadius: 24, backgroundColor: colors.cloth, marginHorizontal: 16, marginTop: 10, paddingHorizontal: 18 },
    searchInput: { flex: 1, height: 48, fontFamily: fonts.regular, fontSize: 16, color: colors.ink },
    chips: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
    bar: { flexDirection: 'row', alignItems: 'center', gap: 20, paddingHorizontal: 16, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: colors.line },
    barButton: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
