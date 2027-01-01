import { FlatList, useWindowDimensions, View } from 'react-native';
import ProductCard from './ProductCard';
import { Skeleton, SlowNote } from './ui';

const PAD = 16;
const GAP = 12;

// How many products fit beside each other: two on a phone, more on a tablet.
export function useGrid() {
    const { width } = useWindowDimensions();
    const columns = width > 1000 ? 4 : width > 700 ? 3 : 2;
    return { columns, card: Math.floor((width - PAD * 2 - GAP * (columns - 1)) / columns) };
}

// A short grid inside a screen that already scrolls.
export default function ProductGrid({ products }) {
    const { card } = useGrid();
    return <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: PAD, columnGap: GAP, rowGap: 24 }}>{products.map((p) => <ProductCard key={p.id} product={p} width={card} />)}</View>;
}

// A long list that only draws what is on the screen.
export function ProductList({ products, ...rest }) {
    const { columns, card } = useGrid();
    return (
        <FlatList
            key={columns} data={products} numColumns={columns} keyExtractor={(p) => p.id}
            columnWrapperStyle={{ paddingHorizontal: PAD, gap: GAP }} contentContainerStyle={{ rowGap: 24, paddingBottom: 32 }}
            renderItem={({ item }) => <ProductCard product={item} width={card} />} initialNumToRender={6} windowSize={7} keyboardShouldPersistTaps="handled" {...rest}
        />
    );
}

// A row that scrolls sideways.
export function ProductRail({ products }) {
    return (
        <FlatList
            horizontal data={products} keyExtractor={(p) => p.id} showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: PAD, gap: GAP }} renderItem={({ item }) => <ProductCard product={item} width={152} />}
        />
    );
}

export function GridSkeleton() {
    const { columns, card } = useGrid();
    return (
        <View>
            <SlowNote />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: PAD, columnGap: GAP, rowGap: 24 }}>
                {Array.from({ length: columns * 2 }, (_, i) => <View key={i} style={{ width: card, gap: 8 }}><Skeleton style={{ height: card * 1.25 }} /><Skeleton style={{ height: 14, width: '85%' }} /><Skeleton style={{ height: 14, width: '40%' }} /></View>)}
            </View>
        </View>
    );
}
