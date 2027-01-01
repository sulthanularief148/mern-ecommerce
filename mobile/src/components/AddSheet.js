import { createContext, useCallback, useContext, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useShop } from '../context/ShopContext';
import { colors, radius } from '../lib/theme';
import Thumb from './Thumb';
import { Button, LinkText, Price, Quantity, Sheet, T } from './ui';

const AddSheetContext = createContext(() => {});

// Opens the "choose a size" panel for a product, from any card.
export const useAddSheet = () => useContext(AddSheetContext);

export function SizePicker({ sizes = [], value, onChange, missing }) {
    return (
        <View>
            <View style={styles.sizes}>
                {sizes.map((size) => (
                    <Pressable key={size} onPress={() => onChange(size)} accessibilityRole="radio" accessibilityState={{ checked: value === size }} style={[styles.size, missing && { borderColor: colors.madder }, value === size && styles.sizeOn]}>
                        <T w="semi" color={value === size ? colors.white : colors.ink}>{size}</T>
                    </Pressable>
                ))}
            </View>
            {missing && <T w="medium" size={14} color={colors.madderDark} style={{ marginTop: 8 }}>Choose a size first</T>}
        </View>
    );
}

function AddPanel({ product, onDone }) {
    const router = useRouter();
    const { addToCart, showToast } = useShop();
    const [size, setSize] = useState(product.sizes?.length === 1 ? product.sizes[0] : '');
    const [quantity, setQuantity] = useState(1);
    const [missing, setMissing] = useState(false);
    const [busy, setBusy] = useState(false);

    const add = async () => {
        if (!size) { setMissing(true); return; }
        setBusy(true);
        const added = await addToCart(product, size, quantity);
        setBusy(false);
        onDone();
        if (added) showToast('Added to your bag. Tap to open it', 'success', '/cart');
    };

    return (
        <View>
            <View style={{ flexDirection: 'row', gap: 14 }}>
                <Thumb src={product.images?.[0]} width={84} />
                <View style={{ flex: 1, paddingTop: 2 }}>
                    <T w="medium" numberOfLines={2}>{product.name}</T>
                    <Price product={product} />
                    <LinkText title="See full details" onPress={() => { onDone(); router.push(`/product/${product.id}`); }} style={{ marginTop: 8 }} />
                </View>
            </View>
            <T w="medium" style={{ marginTop: 18, marginBottom: 8 }}>Size</T>
            <SizePicker sizes={product.sizes} value={size} missing={missing} onChange={(s) => { setSize(s); setMissing(false); }} />
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 22, alignItems: 'center' }}>
                <Quantity value={quantity} onChange={setQuantity} max={Math.max(1, product.stock ?? 99)} />
                <Button title="Add to bag" onPress={add} loading={busy} style={{ flex: 1 }} />
            </View>
        </View>
    );
}

export function AddSheetProvider({ children }) {
    const [product, setProduct] = useState(null);
    const close = useCallback(() => setProduct(null), []);
    return (
        <AddSheetContext.Provider value={setProduct}>
            {children}
            <Sheet open={Boolean(product)} onClose={close} title="Choose a size">{product && <AddPanel key={product.id} product={product} onDone={close} />}</Sheet>
        </AddSheetContext.Provider>
    );
}

const styles = StyleSheet.create({
    sizes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    size: { minWidth: 50, height: 48, paddingHorizontal: 13, borderRadius: radius.button, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
    sizeOn: { backgroundColor: colors.indigo, borderColor: colors.indigo },
});
