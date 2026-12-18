import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../components/ui';
import { colors } from '../../lib/theme';

export default function OrderSuccessScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    return (
        <View style={styles.wrap}>
            <View style={styles.circle}>
                <Ionicons name="checkmark" size={46} color="#fff" />
            </View>
            <Text style={styles.title}>Thank you for your order</Text>
            <Text style={styles.body}>Order #{String(id).slice(0, 8).toUpperCase()} is placed. {"We've emailed you the details."}</Text>
            <Button title="Track this order" onPress={() => router.replace(`/orders/${id}`)} style={styles.btn} />
            <Button title="Continue shopping" variant="outline" onPress={() => router.replace('/')} style={styles.btn} />
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: colors.paper },
    circle: { width: 88, height: 88, borderRadius: 44, backgroundColor: colors.success, alignItems: 'center', justifyContent: 'center' },
    title: { fontSize: 22, fontWeight: '700', color: colors.ink, marginTop: 20, textAlign: 'center' },
    body: { fontSize: 14, color: colors.muted, marginTop: 8, textAlign: 'center' },
    btn: { alignSelf: 'stretch', marginTop: 14 },
});
