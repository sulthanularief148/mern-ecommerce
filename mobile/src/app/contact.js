import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { useShop } from '../context/ShopContext';
import { submitContactForm } from '../lib/services';
import { errorMessage } from '../lib/api';
import { Button, Card, Input } from '../components/ui';
import { colors } from '../lib/theme';

export default function ContactScreen() {
    const { user, showToast } = useShop();
    const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', message: '' });
    const [sending, setSending] = useState(false);
    const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

    const send = async () => {
        if (!form.name.trim() || !form.email.trim() || form.message.trim().length < 10) {
            return showToast('Please add your name, email and a short message', 'error');
        }
        setSending(true);
        try {
            showToast(await submitContactForm({ name: form.name.trim(), email: form.email.trim(), message: form.message.trim() }), 'success');
            setForm((f) => ({ ...f, message: '' }));
        } catch (e) {
            showToast(errorMessage(e, 'Could not send your message'), 'error');
        } finally {
            setSending(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
            <Text style={{ fontSize: 14, color: colors.muted, marginBottom: 12 }}>Questions about an order or a product? Send us a message.</Text>
            <Card>
                <Input label="Name" value={form.name} onChangeText={set('name')} />
                <Input label="Email" value={form.email} onChangeText={set('email')} autoCapitalize="none" keyboardType="email-address" />
                <Input label="Message" value={form.message} onChangeText={set('message')} multiline style={{ marginBottom: 12 }} />
                <Button title="Send message" onPress={send} loading={sending} />
            </Card>
        </ScrollView>
    );
}
