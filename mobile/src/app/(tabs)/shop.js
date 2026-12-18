import { useEffect, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../../context/ShopContext';
import ProductGrid from '../../components/ProductGrid';
import { EmptyState, Loading } from '../../components/ui';
import { colors, radius } from '../../lib/theme';

const SORTS = [
    { key: 'relevant', label: 'Newest' },
    { key: 'low-high', label: 'Price: low to high' },
    { key: 'high-low', label: 'Price: high to low' },
];

// Shop screen: search, filter by category and type, and sort,
// like client/src/pages/Collection.jsx.
export default function ShopScreen() {
    const { category: initialCategory } = useLocalSearchParams();
    const { products, productsLoaded, productsError, loadProducts } = useShop();
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState(initialCategory || 'All');
    const [subCategory, setSubCategory] = useState('All');
    const [sort, setSort] = useState('relevant');
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        if (initialCategory) setCategory(initialCategory);
    }, [initialCategory]);

    const categories = useMemo(() => ['All', ...new Set(products.map((p) => p.category).filter(Boolean))], [products]);
    const subCategories = useMemo(() => {
        const inCategory = category === 'All' ? products : products.filter((p) => p.category === category);
        return ['All', ...new Set(inCategory.map((p) => p.subCategory).filter(Boolean))];
    }, [products, category]);

    const shown = useMemo(() => {
        const q = search.trim().toLowerCase();
        let list = products.filter((p) =>
            (category === 'All' || p.category === category) &&
            (subCategory === 'All' || p.subCategory === subCategory) &&
            (!q || [p.name, p.category, p.subCategory, p.color, p.fabric].some((v) => v?.toLowerCase().includes(q)))
        );
        if (sort === 'low-high') list = [...list].sort((a, b) => a.price - b.price);
        if (sort === 'high-low') list = [...list].sort((a, b) => b.price - a.price);
        return list;
    }, [products, search, category, subCategory, sort]);

    const onRefresh = async () => {
        setRefreshing(true);
        await loadProducts();
        setRefreshing(false);
    };

    return (
        <ScrollView
            style={{ backgroundColor: colors.paper }}
            keyboardShouldPersistTaps="handled"
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
        >
            <View style={styles.searchBox}>
                <Ionicons name="search" size={18} color={colors.muted} />
                <TextInput
                    value={search}
                    onChangeText={setSearch}
                    placeholder="Search products"
                    placeholderTextColor={colors.muted}
                    style={styles.searchInput}
                    returnKeyType="search"
                />
                {!!search && (
                    <Pressable onPress={() => setSearch('')} hitSlop={8}>
                        <Ionicons name="close-circle" size={18} color={colors.muted} />
                    </Pressable>
                )}
            </View>

            <ChipRow values={categories} selected={category} onSelect={(c) => { setCategory(c); setSubCategory('All'); }} />
            {subCategories.length > 2 && <ChipRow values={subCategories} selected={subCategory} onSelect={setSubCategory} small />}
            <ChipRow values={SORTS.map((s) => s.label)} selected={SORTS.find((s) => s.key === sort).label} onSelect={(label) => setSort(SORTS.find((s) => s.label === label).key)} small />

            <Text style={styles.count}>{shown.length} {shown.length === 1 ? 'product' : 'products'}</Text>

            {!productsLoaded ? (
                <Loading />
            ) : productsError ? (
                <EmptyState icon="cloud-offline-outline" title="Couldn't reach the store" message={productsError} actionTitle="Try again" onAction={onRefresh} />
            ) : shown.length === 0 ? (
                <EmptyState icon="search-outline" title="No products found" message="Try another word or filter." />
            ) : (
                <ProductGrid products={shown} />
            )}
        </ScrollView>
    );
}

function ChipRow({ values, selected, onSelect, small }) {
    return (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            {values.map((v) => {
                const on = v === selected;
                return (
                    <Pressable key={v} onPress={() => onSelect(v)} style={[styles.chip, small && styles.chipSmall, on && styles.chipOn]}>
                        <Text style={[styles.chipText, small && { fontSize: 12 }, on && { color: '#fff' }]}>{v}</Text>
                    </Pressable>
                );
            })}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    searchBox: {
        flexDirection: 'row', alignItems: 'center', margin: 16, marginBottom: 4, paddingHorizontal: 14, height: 46,
        backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    },
    searchInput: { flex: 1, marginHorizontal: 8, fontSize: 15, color: colors.ink },
    chips: { paddingHorizontal: 16, paddingVertical: 6, gap: 8 },
    chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
    chipSmall: { paddingVertical: 6, paddingHorizontal: 12 },
    chipOn: { backgroundColor: colors.ink, borderColor: colors.ink },
    chipText: { fontSize: 13, color: colors.ink },
    count: { paddingHorizontal: 16, paddingVertical: 10, color: colors.muted, fontSize: 13 },
});
