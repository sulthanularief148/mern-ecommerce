import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../lib/theme';
import { ORDER_STEPS } from '../lib/checkout';

// The five-step progress line for an order (Placed → Delivered).
export default function OrderTracker({ status }) {
    if (status === 'CANCELLED') {
        return (
            <View style={styles.cancelled}>
                <Ionicons name="close-circle" size={16} color={colors.danger} />
                <Text style={styles.cancelledText}>This order was cancelled.</Text>
            </View>
        );
    }
    const current = Math.max(0, ORDER_STEPS.findIndex((s) => s.key === status));
    return (
        <View style={styles.row}>
            {ORDER_STEPS.map((step, i) => {
                const reached = i <= current;
                return (
                    <View key={step.key} style={styles.step}>
                        <View style={styles.lineRow}>
                            <View style={[styles.line, { opacity: i === 0 ? 0 : 1 }, i <= current && styles.lineOn]} />
                            <View style={[styles.dot, reached && styles.dotOn]}>
                                {i < current && <Ionicons name="checkmark" size={11} color="#fff" />}
                            </View>
                            <View style={[styles.line, { opacity: i === ORDER_STEPS.length - 1 ? 0 : 1 }, i < current && styles.lineOn]} />
                        </View>
                        <Text style={[styles.label, reached && { color: colors.ink, fontWeight: '600' }]}>{step.label}</Text>
                    </View>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', marginVertical: 8 },
    step: { flex: 1, alignItems: 'center' },
    lineRow: { flexDirection: 'row', alignItems: 'center', width: '100%' },
    line: { flex: 1, height: 2, backgroundColor: colors.border },
    lineOn: { backgroundColor: colors.accent },
    dot: {
        width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.border,
        backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center',
    },
    dotOn: { borderColor: colors.accent, backgroundColor: colors.accent },
    label: { fontSize: 10, color: colors.muted, marginTop: 6, textAlign: 'center' },
    cancelled: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF2F2',
        padding: 10, borderRadius: 10, marginVertical: 8,
    },
    cancelledText: { color: colors.danger, marginLeft: 6, fontSize: 13 },
});
