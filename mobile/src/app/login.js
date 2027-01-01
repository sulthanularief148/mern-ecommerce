import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useShop } from '../context/ShopContext';
import { errorMessage } from '../lib/api';
import AuthScreen, { AuthError } from '../components/AuthScreen';
import { Button, Input, LinkText } from '../components/ui';

export default function LoginScreen() {
    const router = useRouter();
    const { login } = useShop();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const submit = async () => {
        setError('');
        setBusy(true);
        try {
            await login({ email: email.trim(), password });
            if (router.canGoBack()) router.back(); else router.replace('/');
        } catch (e) {
            setError(errorMessage(e, "We couldn't sign you in. Please try again."));
            setBusy(false);
        }
    };

    return (
        <AuthScreen title="Welcome back" text="Sign in to follow your orders and save clothes.">
            <AuthError message={error} />
            <Input label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" textContentType="emailAddress" />
            <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" textContentType="password" onSubmitEditing={submit} />
            <Button title="Sign in" onPress={submit} loading={busy} disabled={!email.trim() || !password} />
            <LinkText title="I forgot my password" onPress={() => router.push('/forgot-password')} style={{ paddingVertical: 6 }} />
            <Button title="Create a new account" variant="quiet" onPress={() => router.replace('/register')} />
        </AuthScreen>
    );
}
