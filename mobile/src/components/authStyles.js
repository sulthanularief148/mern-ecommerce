import { StyleSheet } from 'react-native';
import { colors } from '../lib/theme';

// Shared look for the login, sign-up and password screens.
export const authStyles = StyleSheet.create({
    wrap: { padding: 24, paddingTop: 32 },
    title: { fontSize: 26, fontWeight: '700', color: colors.ink, marginTop: 24 },
    sub: { fontSize: 14, color: colors.muted, marginTop: 6, marginBottom: 20 },
    link: { color: colors.accentDark, fontWeight: '600', fontSize: 14 },
    error: { color: colors.danger, marginBottom: 8, fontSize: 13 },
});
