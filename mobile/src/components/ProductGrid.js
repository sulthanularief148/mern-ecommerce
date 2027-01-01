import { StyleSheet, useWindowDimensions, View } from 'react-native';
import ProductCard from './ProductCard';

// Lays products out two per row (three on tablets).
export default function ProductGrid({ products, padding = 16, gap = 12 }) {
    const { width } = useWindowDimensions();
    const columns = width > 700 ? 3 : 2;
    const cardWidth = (width - padding * 2 - gap * (columns - 1)) / columns;
    return (
        <View style={[styles.grid, { paddingHorizontal: padding, columnGap: gap }]}>
            {products.map((p) => (
                <ProductCard key={p.id} product={p} width={cardWidth} />
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    grid: { flexDirection: 'row', flexWrap: 'wrap' },
});
