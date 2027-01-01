// Small building blocks used on many screens: text, buttons, boxes to type
// in, and the panels that slide up from the bottom.
import { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { discountPercent, money } from '../lib/checkout';
import { colors, fonts, radius } from '../lib/theme';

// All text in the app. w is the thickness: regular, medium, semi, bold, display.
export function T({ w = 'regular', size = 16, color = colors.ink, style, children, ...rest }) {
    return <Text {...rest} style={[{ fontFamily: fonts[w], fontSize: size, lineHeight: Math.round(size * (w === 'display' ? 1.15 : 1.4)), color }, style]}>{children}</Text>;
}

const LOOKS = {
    primary: { bg: colors.indigo, fg: colors.white, border: colors.indigo },
    secondary: { bg: colors.white, fg: colors.indigo, border: colors.indigo },
    quiet: { bg: colors.cloth, fg: colors.ink, border: colors.cloth },
    danger: { bg: colors.white, fg: colors.madderDark, border: colors.madder },
};

export function Button({ title, onPress, variant = 'primary', loading = false, disabled = false, small = false, style }) {
    const look = LOOKS[variant];
    return (
        <Pressable
            onPress={onPress} disabled={disabled || loading} accessibilityRole="button" accessibilityState={{ disabled, busy: loading }}
            style={({ pressed }) => [styles.button, { backgroundColor: look.bg, borderColor: look.border }, small && styles.buttonSmall, disabled && { opacity: 0.45 }, pressed && { opacity: 0.8 }, style]}
        >
            {loading ? <ActivityIndicator color={look.fg} /> : <T w="semi" size={small ? 15 : 16} color={look.fg} numberOfLines={1}>{title}</T>}
        </Pressable>
    );
}

export function LinkText({ title, onPress, color = colors.indigo, style }) {
    return <Pressable onPress={onPress} hitSlop={10} accessibilityRole="button" style={style}><T w="semi" color={color}>{title}</T></Pressable>;
}

export function Input({ label, hint, error, style, ...props }) {
    const [focused, setFocused] = useState(false);
    return (
        <View style={style}>
            {!!label && <T w="medium" size={15} style={{ marginBottom: 6 }}>{label}</T>}
            <TextInput
                placeholderTextColor="#9296AE" accessibilityLabel={label || props.placeholder} {...props}
                onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
                style={[styles.input, props.multiline && styles.multiline, focused && { borderColor: colors.indigo }, error && { borderColor: colors.madder }]}
            />
            {(error || hint) ? <T size={14} color={error ? colors.madderDark : colors.muted} style={{ marginTop: 4 }}>{error || hint}</T> : null}
        </View>
    );
}

export function Chip({ title, active, onPress }) {
    return (
        <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: active }} style={[styles.chip, active && { backgroundColor: colors.indigo, borderColor: colors.indigo }]}>
            <T w="medium" size={15} color={active ? colors.white : colors.ink}>{title}</T>
        </Pressable>
    );
}

const TONES = { plain: [colors.indigoSoft, colors.indigo], good: [colors.leafSoft, colors.leaf], bad: [colors.madderSoft, colors.madderDark] };
export function Tag({ title, tone = 'plain' }) {
    return <View style={[styles.tag, { backgroundColor: TONES[tone][0] }]}><T w="semi" size={14} color={TONES[tone][1]}>{title}</T></View>;
}

export function Price({ product, size = 16 }) {
    const was = discountPercent(product) > 0;
    return (
        <View style={styles.price}>
            <T w="bold" size={size} color={was ? colors.madderDark : colors.ink}>{money(product.price)}</T>
            {was && <T size={size * 0.85} color={colors.muted} style={{ textDecorationLine: 'line-through' }}>{money(product.compareAtPrice)}</T>}
        </View>
    );
}

export function Stars({ rating = 0, size = 14, onPick }) {
    return (
        <View style={{ flexDirection: 'row' }} accessible={!onPick} accessibilityLabel={onPick ? undefined : `Rated ${rating} out of 5`}>
            {[1, 2, 3, 4, 5].map((n) => {
                const star = <Ionicons name="star" size={size} color={rating >= n - 0.5 ? colors.turmeric : '#DADDEA'} />;
                return onPick
                    ? <Pressable key={n} onPress={() => onPick(n)} hitSlop={4} accessibilityRole="button" accessibilityLabel={`${n} stars`} style={{ marginRight: 8 }}>{star}</Pressable>
                    : <View key={n} style={{ marginRight: 1 }}>{star}</View>;
            })}
        </View>
    );
}

// Plus and minus around a number.
export function Quantity({ value, onChange, min = 1, max = 99 }) {
    const step = (icon, next, off) => (
        <Pressable onPress={() => onChange(next)} disabled={off} accessibilityRole="button" accessibilityLabel={icon === 'add' ? 'One more' : 'One less'} style={[styles.step, off && { opacity: 0.3 }]}>
            <Ionicons name={icon} size={18} color={colors.ink} />
        </Pressable>
    );
    return <View style={styles.quantity}>{step('remove', value - 1, value <= min)}<T w="semi" style={{ minWidth: 26, textAlign: 'center' }}>{value}</T>{step('add', value + 1, value >= max)}</View>;
}

// One line of a menu: icon, words, arrow.
export function MenuRow({ icon, title, note, onPress, color = colors.ink, last = false }) {
    return (
        <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.menuRow, !last && styles.divider, pressed && { opacity: 0.6 }]}>
            <Ionicons name={icon} size={22} color={color === colors.ink ? colors.indigo : color} />
            <View style={{ flex: 1 }}><T w="medium" color={color}>{title}</T>{!!note && <T size={14} color={colors.muted}>{note}</T>}</View>
            <Ionicons name="chevron-forward" size={17} color={colors.muted} />
        </Pressable>
    );
}

// A choice with a round mark, for delivery, payment and addresses.
export function Option({ selected, onPress, right, children }) {
    return (
        <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: selected }} style={[styles.option, selected && { borderColor: colors.indigo, backgroundColor: colors.indigoSoft }]}>
            <View style={[styles.radio, selected && { borderColor: colors.indigo }]}>{selected && <View style={styles.radioDot} />}</View>
            <View style={{ flex: 1 }}>{children}</View>
            {right}
        </Pressable>
    );
}

// Price lines like "Delivery ... Free".
export function Totals({ totals, coupon }) {
    const rows = [
        ['Items', money(totals.subtotal)],
        totals.discountAmount > 0 && [`Coupon ${coupon || ''}`, `- ${money(totals.discountAmount)}`, colors.leaf],
        ['Delivery', totals.shippingFee > 0 ? money(totals.shippingFee) : 'Free', totals.shippingFee > 0 ? undefined : colors.leaf],
        ['Tax', money(totals.taxAmount)],
        totals.pointsDiscount > 0 && ['Points', `- ${money(totals.pointsDiscount)}`, colors.leaf],
    ].filter(Boolean);
    return (
        <View style={{ gap: 8 }}>
            {rows.map(([label, value, color]) => <View key={label} style={styles.between}><T color={colors.muted}>{label}</T><T w="medium" color={color}>{value}</T></View>)}
            <View style={[styles.between, styles.total]}><T w="bold" size={19}>Total</T><T w="bold" size={19}>{money(totals.total)}</T></View>
        </View>
    );
}

// The panel that slides up from the bottom.
export function Sheet({ open, onClose, title, children, footer }) {
    const insets = useSafeAreaInsets();
    const [lift] = useState(() => new Animated.Value(80));
    useEffect(() => {
        lift.setValue(80);
        if (open) Animated.timing(lift, { toValue: 0, duration: 220, useNativeDriver: true }).start();
    }, [open, lift]);
    return (
        <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, justifyContent: 'flex-end' }}>
                <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(18,21,63,0.5)' }]} onPress={onClose} accessibilityLabel="Close" />
                <Animated.View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16), transform: [{ translateY: lift }] }]}>
                    <View style={styles.sheetHead}>
                        <T w="bold" size={20} style={{ flex: 1 }}>{title}</T>
                        <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close"><Ionicons name="close" size={26} color={colors.ink} /></Pressable>
                    </View>
                    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 8 }} style={{ flexGrow: 0 }}>{children}</ScrollView>
                    {footer && <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>{footer}</View>}
                </Animated.View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

// The bar with the main button, always in reach at the bottom.
export function BottomBar({ children }) {
    const insets = useSafeAreaInsets();
    return <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 10) }]}>{children}</View>;
}

export function Heading({ title, action, onAction, style }) {
    return (
        <View style={[styles.between, { alignItems: 'center', marginBottom: 12 }, style]}>
            <T w="display" size={22} style={{ flex: 1 }}>{title}</T>
            {action && <LinkText title={action} onPress={onAction} />}
        </View>
    );
}

// Grey boxes shown while something loads. After a few seconds it says why.
export function Skeleton({ style }) {
    const [fade] = useState(() => new Animated.Value(0.5));
    useEffect(() => {
        const loop = Animated.loop(Animated.sequence([
            Animated.timing(fade, { toValue: 1, duration: 700, useNativeDriver: true }),
            Animated.timing(fade, { toValue: 0.5, duration: 700, useNativeDriver: true }),
        ]));
        loop.start();
        return () => loop.stop();
    }, [fade]);
    return <Animated.View style={[{ backgroundColor: colors.line, borderRadius: radius.photo, opacity: fade }, style]} />;
}

export function SlowNote() {
    const [slow, setSlow] = useState(false);
    useEffect(() => { const timer = setTimeout(() => setSlow(true), 4000); return () => clearTimeout(timer); }, []);
    return slow ? <T color={colors.muted} style={{ paddingHorizontal: 16, paddingVertical: 10 }}>The store is waking up. This can take a few seconds.</T> : null;
}

export function Loading({ rows = 4 }) {
    return (
        <View style={{ flex: 1, backgroundColor: colors.white, padding: 16, gap: 18 }} accessibilityLabel="Loading">
            {Array.from({ length: rows }, (_, i) => <View key={i} style={{ flexDirection: 'row', gap: 14 }}><Skeleton style={{ width: 72, height: 90 }} /><View style={{ flex: 1, gap: 10, paddingTop: 6 }}><Skeleton style={{ height: 16, width: '80%' }} /><Skeleton style={{ height: 16, width: '45%' }} /></View></View>)}
            <SlowNote />
        </View>
    );
}

export function EmptyState({ icon = 'bag-outline', title, message, actionTitle, onAction }) {
    return (
        <View style={styles.empty}>
            <View style={styles.emptyIcon}><Ionicons name={icon} size={34} color={colors.indigo} /></View>
            <T w="bold" size={21} style={{ textAlign: 'center' }}>{title}</T>
            {!!message && <T color={colors.muted} style={{ textAlign: 'center', marginTop: 6, maxWidth: 300 }}>{message}</T>}
            {actionTitle && <Button title={actionTitle} onPress={onAction} style={{ marginTop: 20, minWidth: 190 }} />}
        </View>
    );
}

export const ErrorState = ({ message, onRetry }) => <EmptyState icon="cloud-offline-outline" title="This didn't load" message={message} actionTitle="Try again" onAction={onRetry} />;

const styles = StyleSheet.create({
    button: { minHeight: 50, borderRadius: radius.button, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
    buttonSmall: { minHeight: 42, paddingHorizontal: 16 },
    input: { minHeight: 50, borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.button, paddingHorizontal: 14, backgroundColor: colors.white, fontFamily: fonts.regular, fontSize: 16, color: colors.ink },
    multiline: { minHeight: 104, paddingTop: 12, paddingBottom: 12, textAlignVertical: 'top' },
    chip: { minHeight: 42, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 21, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.white },
    tag: { alignSelf: 'flex-start', borderRadius: 5, paddingHorizontal: 9, paddingVertical: 3 },
    price: { flexDirection: 'row', alignItems: 'baseline', gap: 7 },
    quantity: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.button, alignSelf: 'flex-start', height: 46 },
    step: { width: 42, height: 44, alignItems: 'center', justifyContent: 'center' },
    menuRow: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 58, paddingVertical: 8 },
    divider: { borderBottomWidth: 1, borderBottomColor: colors.line },
    option: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.button, padding: 14, marginBottom: 10 },
    radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#B9BDD0', alignItems: 'center', justifyContent: 'center' },
    radioDot: { width: 11, height: 11, borderRadius: 6, backgroundColor: colors.indigo },
    between: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
    total: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 12, marginTop: 4 },
    sheet: { backgroundColor: colors.white, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, maxHeight: '88%' },
    sheetHead: { flexDirection: 'row', alignItems: 'center', padding: 16, paddingBottom: 14 },
    bottomBar: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.white, paddingHorizontal: 16, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.line },
    empty: { flex: 1, minHeight: 380, alignItems: 'center', justifyContent: 'center', padding: 28, backgroundColor: colors.white },
    emptyIcon: { width: 76, height: 76, borderRadius: 38, backgroundColor: colors.indigoSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
});
