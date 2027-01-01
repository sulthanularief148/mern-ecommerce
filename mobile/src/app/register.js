import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useShop } from '../context/ShopContext';
import { errorMessage } from '../lib/api';
import AuthScreen, { AuthError } from '../components/AuthScreen';
import { Button, Input } from '../components/ui';

export const PASSWORD_HINT = 'At least 8 characters, with a capital letter, a small letter, a number and a symbol';
export const strongPassword = (p) => p.length >= 8 && /[A-Z]/.test(p) && /[a-z]/.test(p) && /\d/.test(p) && /[^A-Za-z0-9]/.test(p);

export default function RegisterScreen() {
    const router = useRouter();
    const { register } = useShop();
    const [form, setForm] = useState({ name: '', email: '', password: '', referralCode: '' });
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const bind = (key) => ({ value: form[key], onChangeText: (v) => setForm((f) => ({ ...f, [key]: v })) });

    const submit = async () => {
        if (!strongPassword(form.password)) { setError(`Choose a stronger password. ${PASSWORD_HINT}.`); return; }
        setError('');
        setBusy(true);
        try {
            await register({ name: form.name.trim(), email: form.email.trim(), password: form.password, referralCode: form.referralCode.trim() });
            if (router.canGoBack()) router.back(); else router.replace('/');
        } catch (e) {
            setError(errorMessage(e, "We couldn't create your account. Please try again."));
            setBusy(false);
        }
    };

    return (
        <AuthScreen title="Create your account" text="Check out faster, follow your orders and collect points.">
            <AuthError message={error} />
            <Input label="Your name" autoComplete="name" {...bind('name')} />
            <Input label="Email" autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" {...bind('email')} />
            <Input label="Password" secureTextEntry autoComplete="new-password" textContentType="newPassword" hint={PASSWORD_HINT} {...bind('password')} />
            <Input label="Invite code (optional)" autoCapitalize="characters" autoCorrect={false} {...bind('referralCode')} />
            <Button title="Create account" onPress={submit} loading={busy} disabled={!form.name.trim() || !form.email.trim() || !form.password} />
            <Button title="I already have an account" variant="quiet" onPress={() => router.replace('/login')} />
        </AuthScreen>
    );
}
