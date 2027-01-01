import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../lib/theme';

// The "Webfarm's WEAR" wordmark from the web store, drawn with text.
export default function Logo({ light = false }) {
    return (
        <View style={styles.row}>
            <Text style={[styles.mark, { color: light ? '#E6CE8F' : colors.accent }]}>W</Text>
            <View>
                <Text style={[styles.word, { color: light ? '#fff' : colors.ink }]}>{"Webfarm's"}</Text>
                <Text style={[styles.tag, { color: light ? colors.accent : colors.accentDark }]}>WEAR</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center' },
    mark: { fontSize: 28, fontWeight: '300', marginRight: 6 },
    word: { fontSize: 18, fontWeight: '700', lineHeight: 20 },
    tag: { fontSize: 9, fontWeight: '700', letterSpacing: 3 },
});
