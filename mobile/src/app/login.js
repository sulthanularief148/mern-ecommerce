import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useShop } from '../context/ShopContext';
import { errorMessage } from '../lib/api';
import { Button, Input } from '../components/ui';
import Logo from '../components/Logo';
import { authStyles as styles } from '../components/authStyles';

export default function LoginScreen() {
    const router = useRouter();
    const { login, showToast } = useShop();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const onSubmit = async () => {
        setError('');
        if (!email.trim() || !password) {
            setError('Please enter your email and password.');
            return;
        }
        setLoading(true);
        try {
            const user = await login({ email: email.trim(), password });
            showToast(`Welcome back, ${user.name?.split(' ')[0] || ''}`, 'success');
            router.back();
        } catch (e) {
            setError(errorMessage(e, 'Could not log you in.'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
                <Logo />
                <Text style={styles.title}>Welcome back</Text>
                <Text style={styles.sub}>{"Log in to your Webfarm's Wear account."}</Text>
                <Input label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" textContentType="emailAddress" />
                <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" textContentType="password" onSubmitEditing={onSubmit} />
                {!!error && <Text style={styles.error}>{error}</Text>}
                <Button title="Log in" onPress={onSubmit} loading={loading} style={{ marginTop: 8 }} />
                <Pressable onPress={() => router.push('/forgot-password')} style={{ marginTop: 16 }}>
                    <Text style={styles.link}>Forgot your password?</Text>
                </Pressable>
                <Pressable onPress={() => router.replace('/register')} style={{ marginTop: 24 }}>
                    <Text style={styles.sub}>New here? <Text style={styles.link}>Create an account</Text></Text>
                </Pressable>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}
