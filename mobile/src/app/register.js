import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useShop } from '../context/ShopContext';
import { errorMessage } from '../lib/api';
import { Button, Input } from '../components/ui';
import Logo from '../components/Logo';
import { authStyles as styles } from '../components/authStyles';

export default function RegisterScreen() {
    const router = useRouter();
    const { register, showToast } = useShop();
    const [form, setForm] = useState({ name: '', email: '', password: '', referralCode: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

    const onSubmit = async () => {
        setError('');
        if (!form.name.trim() || !form.email.trim() || !form.password) {
            setError('Please fill in your name, email and password.');
            return;
        }
        if (form.password.length < 8) {
            setError('Your password needs at least 8 characters.');
            return;
        }
        setLoading(true);
        try {
            await register({ ...form, name: form.name.trim(), email: form.email.trim(), referralCode: form.referralCode.trim() });
            showToast('Your account is ready', 'success');
            router.back();
        } catch (e) {
            setError(errorMessage(e, 'Could not create your account.'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
                <Logo />
                <Text style={styles.title}>Create your account</Text>
                <Text style={styles.sub}>Shop faster, track orders and earn points.</Text>
                <Input label="Full name" value={form.name} onChangeText={set('name')} autoComplete="name" />
                <Input label="Email" value={form.email} onChangeText={set('email')} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
                <Input label="Password" value={form.password} onChangeText={set('password')} secureTextEntry autoComplete="new-password" textContentType="newPassword" />
                <Text style={[styles.sub, { marginTop: -6, fontSize: 12 }]}>At least 8 characters, with a capital letter, a small letter, a number and a symbol.</Text>
                <Input label="Referral code (optional)" value={form.referralCode} onChangeText={set('referralCode')} autoCapitalize="characters" />
                {!!error && <Text style={styles.error}>{error}</Text>}
                <Button title="Create account" onPress={onSubmit} loading={loading} style={{ marginTop: 8 }} />
                <Pressable onPress={() => router.replace('/login')} style={{ marginTop: 24 }}>
                    <Text style={styles.sub}>Already have an account? <Text style={styles.link}>Log in</Text></Text>
                </Pressable>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}
