import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { colors } from '../lib/theme';
import Fabric from './Fabric';
import Logo from './Logo';
import { T } from './ui';

// The shared look of sign in, create account and forgot password.
export default function AuthScreen({ title, text, children }) {
    return (
        <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.white }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 32 }}>
                <Fabric weave="indigo" scale={1.3} top={false} style={{ padding: 24, paddingBottom: 34, alignItems: 'flex-start' }}><View style={{ backgroundColor: colors.white, paddingHorizontal: 14, paddingVertical: 10 }}><Logo size={28} /></View></Fabric>
                <View style={{ padding: 20, gap: 14 }}>
                    <View><T w="display" size={28}>{title}</T><T color={colors.muted} style={{ marginTop: 4 }}>{text}</T></View>
                    {children}
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

export const AuthError = ({ message }) => (message ? <View accessibilityRole="alert" style={{ backgroundColor: colors.madderSoft, padding: 12, borderRadius: 8 }}><T color={colors.madderDark}>{message}</T></View> : null);
