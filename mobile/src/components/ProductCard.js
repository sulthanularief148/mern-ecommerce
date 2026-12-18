import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../context/ShopContext';
import { colors, radius } from '../lib/theme';
import { money } from '../lib/checkout';
import { listingImage } from '../lib/productImage';
import { Stars } from './ui';

// One product tile in a grid: photo, name, price and a heart button.
export default function ProductCard({ product, width }) {
    const router = useRouter();
    const { isWishlisted, toggleWishlist } = useShop();
    const image = listingImage(product.images?.[0]);
    const saved = isWishlisted(product.id);
    const hasSale = product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price);

    const onHeart = async () => {
        const ok = await toggleWishlist(product.id);
        if (!ok) router.push('/login');
    };

    return (
        <Pressable style={[styles.card, { width }]} onPress={() => router.push(`/product/${product.id}`)}>
            <View>
                <Image source={image} style={[styles.image, { height: width * 1.25 }]} contentFit="cover" transition={150} />
                <Pressable onPress={onHeart} hitSlop={8} style={styles.heart}>
                    <Ionicons name={saved ? 'heart' : 'heart-outline'} size={18} color={saved ? colors.danger : colors.ink} />
                </Pressable>
                {product.bestseller && (
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>BESTSELLER</Text>
                    </View>
                )}
            </View>
            <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
            {product.reviewCount > 0 && (
                <View style={styles.ratingRow}>
                    <Stars rating={product.averageRating} size={11} />
                    <Text style={styles.ratingText}>({product.reviewCount})</Text>
                </View>
            )}
            <View style={styles.priceRow}>
                <Text style={styles.price}>{money(product.price)}</Text>
                {hasSale && <Text style={styles.compare}>{money(product.compareAtPrice)}</Text>}
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: { marginBottom: 18 },
    image: { width: '100%', borderRadius: radius.md, backgroundColor: colors.faint },
    heart: {
        position: 'absolute', top: 8, right: 8, width: 32, height: 32, borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center',
    },
    badge: {
        position: 'absolute', top: 8, left: 8, backgroundColor: colors.accent,
        paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6,
    },
    badgeText: { color: '#fff', fontSize: 9, fontWeight: '700', letterSpacing: 0.6 },
    name: { marginTop: 8, fontSize: 13, color: colors.ink, lineHeight: 18 },
    ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
    ratingText: { fontSize: 11, color: colors.muted, marginLeft: 4 },
    priceRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
    price: { fontSize: 14, fontWeight: '700', color: colors.ink },
    compare: { fontSize: 12, color: colors.muted, textDecorationLine: 'line-through', marginLeft: 6 },
});
