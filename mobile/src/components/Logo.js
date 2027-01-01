import { Image, StyleSheet, View } from 'react-native';
import { T } from './ui';
import { colors } from '../lib/theme';

// The shirt logo with the store's name beside it. The pictures come from
// /brand, like the logo in the web store.
export default function Logo({ onDark = false, size = 30 }) {
    return (
        <View style={styles.row} accessibilityRole="header" accessibilityLabel="Webfarm's Wear">
            <Image
                source={onDark ? require('../../assets/logo-mark-on-dark.png') : require('../../assets/logo-mark.png')}
                style={{ width: size * 1.135, height: size }}
                resizeMode="contain"
            />
            <T w="display" size={size * 0.64} color={onDark ? colors.white : colors.ink}>{'Webfarm’s Wear'}</T>
        </View>
    );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: 8 } });
