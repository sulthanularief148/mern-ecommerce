import { useState } from 'react';
import { Linking, ScrollView, View } from 'react-native';
import { useShop } from '../context/ShopContext';
import { submitContactForm } from '../lib/services';
import { errorMessage } from '../lib/api';
import { colors } from '../lib/theme';
import { Button, Input, MenuRow, T } from '../components/ui';

export default function ContactScreen() {
    const { user, settings, showToast } = useShop();
    const [form, setForm] = useState({ message: '' });
    // Filled in from the account until the person types something else.
    const value = (key) => form[key] ?? user?.[key] ?? '';
    const [busy, setBusy] = useState(false);
    const bind = (key) => ({ value: value(key), onChangeText: (v) => setForm((f) => ({ ...f, [key]: v })) });
    const open = (url) => Linking.openURL(url).catch(() => showToast("That didn't open on this phone", 'error'));

    const send = async () => {
        setBusy(true);
        try {
            await submitContactForm({ name: value('name').trim(), email: value('email').trim(), message: form.message.trim() });
            setForm((f) => ({ ...f, message: '' }));
            showToast('Message sent. We will write back soon', 'success');
        } catch (e) {
            showToast(errorMessage(e, "Your message didn't send. Please try again."), 'error');
        }
        setBusy(false);
    };

    const { supportPhone: phone, supportEmail: email, address } = settings || {};
    return (
        <ScrollView style={{ backgroundColor: colors.white }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
            {!!phone && <MenuRow icon="call-outline" title={phone} note="Call us" onPress={() => open(`tel:${phone.replace(/[^\d+]/g, '')}`)} />}
            {!!email && <MenuRow icon="mail-outline" title={email} note="Email us" onPress={() => open(`mailto:${email}`)} />}
            {!!address && <MenuRow icon="location-outline" title={address} note="Open in maps" onPress={() => open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`)} last />}
            <View style={{ gap: 14, marginTop: 26 }}>
                <T w="semi" size={19}>Send a message</T>
                <Input label="Your name" {...bind('name')} />
                <Input label="Email" autoCapitalize="none" keyboardType="email-address" {...bind('email')} />
                <Input label="How can we help?" multiline maxLength={2000} placeholder="If it's about an order, add the order number" {...bind('message')} />
                <Button title="Send message" onPress={send} loading={busy} disabled={!value('name').trim() || !value('email').trim() || form.message.trim().length < 10} />
            </View>
        </ScrollView>
    );
}
