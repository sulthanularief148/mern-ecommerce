// Small building blocks used on many screens: buttons, inputs, headings.
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../lib/theme';

export function Button({ title, onPress, variant = 'primary', loading = false, disabled = false, icon, style }) {
    const isPrimary = variant === 'primary';
    const isGold = variant === 'gold';
    const bg = isPrimary ? colors.ink : isGold ? colors.accent : colors.white;
    const fg = isPrimary || isGold ? colors.white : colors.ink;
    return (
        <Pressable
            onPress={onPress}
            disabled={disabled || loading}
            style={({ pressed }) => [
                styles.button,
                { backgroundColor: bg, borderColor: isPrimary ? colors.ink : isGold ? colors.accent : colors.border },
                (disabled || loading) && { opacity: 0.5 },
                pressed && { opacity: 0.8 },
                style,
            ]}
        >
            {loading ? (
                <ActivityIndicator color={fg} />
            ) : (
                <View style={styles.row}>
                    {icon && <Ionicons name={icon} size={18} color={fg} style={{ marginRight: 8 }} />}
                    <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>
                </View>
            )}
        </Pressable>
    );
}

export function Input({ label, error, style, ...props }) {
    return (
        <View style={[{ marginBottom: 12 }, style]}>
            {label && <Text style={styles.label}>{label}</Text>}
            <TextInput
                placeholderTextColor={colors.muted}
                style={[styles.input, props.multiline && styles.multiline, error && { borderColor: colors.danger }]}
                {...props}
            />
            {!!error && <Text style={styles.error}>{error}</Text>}
        </View>
    );
}

export function SectionTitle({ first, second, style }) {
    return (
        <View style={[styles.titleRow, style]}>
            <Text style={styles.titleFirst}>{first} </Text>
            <Text style={styles.titleSecond}>{second}</Text>
            <View style={styles.titleLine} />
        </View>
    );
}

export function Loading({ text }) {
    return (
        <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.accent} />
            {text && <Text style={[styles.muted, { marginTop: 12 }]}>{text}</Text>}
        </View>
    );
}

export function EmptyState({ icon = 'bag-outline', title, message, actionTitle, onAction }) {
    return (
        <View style={styles.center}>
            <Ionicons name={icon} size={56} color={colors.accent} />
            <Text style={styles.emptyTitle}>{title}</Text>
            {message && <Text style={[styles.muted, { textAlign: 'center', marginTop: 6 }]}>{message}</Text>}
            {actionTitle && <Button title={actionTitle} onPress={onAction} style={{ marginTop: 20, minWidth: 180 }} />}
        </View>
    );
}

export function Stars({ rating = 0, size = 14 }) {
    return (
        <View style={styles.row}>
            {[1, 2, 3, 4, 5].map((n) => (
                <Ionicons
                    key={n}
                    name={rating >= n ? 'star' : rating >= n - 0.5 ? 'star-half' : 'star-outline'}
                    size={size}
                    color={colors.accent}
                />
            ))}
        </View>
    );
}

export function Card({ children, style }) {
    return <View style={[styles.card, style]}>{children}</View>;
}

// One "label .... value" line, used for price breakdowns.
export function Row({ label, value, bold, valueColor }) {
    return (
        <View style={styles.sumRow}>
            <Text style={[styles.sumLabel, bold && styles.sumBold]}>{label}</Text>
            <Text style={[styles.sumValue, bold && styles.sumBold, valueColor && { color: valueColor }]}>{value}</Text>
        </View>
    );
}

export const styles = StyleSheet.create({
    sumRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
    sumLabel: { color: colors.muted, fontSize: 14, flexShrink: 1, marginRight: 8 },
    sumValue: { color: colors.ink, fontSize: 14 },
    sumBold: { fontWeight: '700', color: colors.ink, fontSize: 16 },
    row: { flexDirection: 'row', alignItems: 'center' },
    button: {
        height: 50,
        borderRadius: radius.md,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 18,
    },
    buttonText: { fontSize: 15, fontWeight: '600', letterSpacing: 0.3 },
    label: { fontSize: 13, color: colors.ink, marginBottom: 6, fontWeight: '500' },
    input: {
        height: 48,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.md,
        paddingHorizontal: 14,
        backgroundColor: colors.white,
        fontSize: 15,
        color: colors.ink,
    },
    multiline: { height: undefined, minHeight: 96, paddingTop: 12, textAlignVertical: 'top' },
    error: { color: colors.danger, fontSize: 12, marginTop: 4 },
    titleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
    titleFirst: { fontSize: 18, color: colors.muted, letterSpacing: 1 },
    titleSecond: { fontSize: 18, color: colors.ink, fontWeight: '700', letterSpacing: 1 },
    titleLine: { height: 2, width: 32, backgroundColor: colors.accent, marginLeft: 8 },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, minHeight: 300 },
    muted: { color: colors.muted, fontSize: 14 },
    emptyTitle: { fontSize: 18, fontWeight: '600', color: colors.ink, marginTop: 14 },
    card: {
        backgroundColor: colors.white,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 16,
    },
});
