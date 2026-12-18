import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { forgotPassword } from '../lib/services';
import { errorMessage } from '../lib/api';
import { Button, Input } from '../components/ui';
import { authStyles as styles } from '../components/authStyles';

// Sends the reset email. The link in that email opens the web store's
// reset page, where the customer picks a new password.
export default function ForgotPasswordScreen() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const onSubmit = async () => {
        setError('');
        setMessage('');
        if (!email.trim()) return setError('Please enter your email.');
        setLoading(true);
        try {
            setMessage(await forgotPassword(email.trim()));
        } catch (e) {
            setError(errorMessage(e));
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
            <Text style={styles.title}>Reset your password</Text>
            <Text style={styles.sub}>{"We'll email you a link to choose a new one."}</Text>
            <Input label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
            {!!error && <Text style={styles.error}>{error}</Text>}
            {!!message && <Text style={[styles.sub, { color: '#16A34A' }]}>{message}</Text>}
            <Button title="Send reset link" onPress={onSubmit} loading={loading} />
        </ScrollView>
    );
}
