import { useState } from 'react';
import { View } from 'react-native';
import { forgotPassword } from '../lib/services';
import { errorMessage } from '../lib/api';
import { colors } from '../lib/theme';
import AuthScreen, { AuthError } from '../components/AuthScreen';
import { Button, Input, T } from '../components/ui';

// Sends the reset email. The link in that email opens the web store's reset
// page, where the customer picks a new password.
export default function ForgotPasswordScreen() {
    const [email, setEmail] = useState('');
    const [busy, setBusy] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState('');

    const submit = async () => {
        setError('');
        setBusy(true);
        try {
            await forgotPassword(email.trim());
            setSent(true);
        } catch (e) {
            setError(errorMessage(e));
        }
        setBusy(false);
    };

    return (
        <AuthScreen title="Forgot your password?" text="We email you a link to choose a new one.">
            <AuthError message={error} />
            {sent ? <View style={{ backgroundColor: colors.leafSoft, padding: 14, borderRadius: 8 }}><T>If {email.trim()} has an account, the email is on its way. Look in your spam folder too.</T></View> : (
                <>
                    <Input label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" />
                    <Button title="Send the link" onPress={submit} loading={busy} disabled={!email.trim()} />
                </>
            )}
        </AuthScreen>
    );
}
