import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../context/ShopContext';
import { useAddSheet } from './AddSheet';
import { discountPercent } from '../lib/checkout';
import { listPhoto } from '../lib/productImage';
import { colors, radius } from '../lib/theme';
import { Price, Stars, T } from './ui';

// One product: photo, heart, a plus button to choose a size, name and price.
function ProductCard({ product, width }) {
    const router = useRouter();
    const { isWishlisted, toggleWishlist } = useShop();
    const openAddSheet = useAddSheet();
    const saved = isWishlisted(product.id);
    const off = discountPercent(product);
    const soldOut = product.stock === 0;

    return (
        <View style={{ width }}>
            <Pressable onPress={() => router.push(`/product/${product.id}`)} accessibilityRole="link" accessibilityLabel={product.name}>
                <Image source={listPhoto(product.images?.[0])} style={[styles.photo, { height: width * 1.25 }, soldOut && { opacity: 0.5 }]} contentFit="cover" transition={150} recyclingKey={product.id} />
                {(soldOut || off > 0) && <View style={[styles.flag, soldOut && { backgroundColor: colors.ink }]}><T w="semi" size={14} color={colors.white}>{soldOut ? 'Sold out' : `${off}% off`}</T></View>}
                <T size={15} numberOfLines={2} style={{ marginTop: 9 }}>{product.name}</T>
                <View style={{ marginTop: 2 }}><Price product={product} /></View>
                {product.reviewCount > 0 && <View style={styles.rating}><Stars rating={product.averageRating} size={13} /><T size={14} color={colors.muted}>{product.reviewCount}</T></View>}
                {product.stock > 0 && product.stock <= 5 && <T w="medium" size={14} color={colors.madderDark}>Only {product.stock} left</T>}
            </Pressable>
            <Pressable onPress={() => toggleWishlist(product)} hitSlop={6} accessibilityRole="button" accessibilityLabel={saved ? 'Remove from saved' : 'Save'} style={[styles.round, { top: 8 }]}>
                <Ionicons name={saved ? 'heart' : 'heart-outline'} size={20} color={saved ? colors.madder : colors.ink} />
            </Pressable>
            {!soldOut && (
                <Pressable onPress={() => openAddSheet(product)} hitSlop={6} accessibilityRole="button" accessibilityLabel={`Add ${product.name} to bag`} style={[styles.round, { top: width * 1.25 - 46, backgroundColor: colors.indigo }]}>
                    <Ionicons name="add" size={22} color={colors.white} />
                </Pressable>
            )}
        </View>
    );
}

export default memo(ProductCard);

const styles = StyleSheet.create({
    photo: { width: '100%', borderRadius: radius.photo, backgroundColor: colors.cloth },
    flag: { position: 'absolute', left: 0, top: 12, backgroundColor: colors.madder, paddingHorizontal: 9, paddingVertical: 3 },
    round: { position: 'absolute', right: 8, width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.95)', alignItems: 'center', justifyContent: 'center' },
    rating: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
});
