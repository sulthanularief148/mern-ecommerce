import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ORDER_STEPS, shortDate } from '../lib/checkout';
import { colors } from '../lib/theme';
import { T } from './ui';

// The five steps of an order, top to bottom, with the current one marked.
export default function OrderTracker({ order }) {
    if (order.status === 'CANCELLED') {
        return (
            <View style={styles.cancelled}>
                <T w="semi" color={colors.madderDark}>This order was cancelled</T>
                {!!order.cancelReason && <T>{order.cancelReason}</T>}
            </View>
        );
    }
    const at = ORDER_STEPS.findIndex((s) => s.key === order.status);
    return (
        <View>
            {ORDER_STEPS.map((step, i) => {
                const done = i < at || order.status === 'DELIVERED';
                const now = i === at && !done;
                const date = i === 0 ? order.createdAt : step.key === 'DELIVERED' ? order.deliveredAt : null;
                return (
                    <View key={step.key} style={styles.step}>
                        <View style={{ alignItems: 'center' }}>
                            <View style={[styles.dot, done && { backgroundColor: colors.leaf, borderColor: colors.leaf }, now && { backgroundColor: colors.indigo, borderColor: colors.indigo }]}>
                                {done ? <Ionicons name="checkmark" size={16} color={colors.white} /> : now ? <View style={styles.now} /> : null}
                            </View>
                            {i < ORDER_STEPS.length - 1 && <View style={[styles.line, i < at && { backgroundColor: colors.leaf }]} />}
                        </View>
                        <View style={{ paddingTop: 2, paddingBottom: 18 }}>
                            <T w={now ? 'semi' : 'regular'} color={done || now ? colors.ink : colors.muted}>{step.label}</T>
                            {!!date && <T size={14} color={colors.muted}>{shortDate(date)}</T>}
                        </View>
                    </View>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    step: { flexDirection: 'row', gap: 14 },
    dot: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: colors.line, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
    now: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.white },
    line: { flex: 1, width: 2, minHeight: 14, backgroundColor: colors.line },
    cancelled: { backgroundColor: colors.madderSoft, borderRadius: 4, padding: 14 },
});
