import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useShop } from '../context/ShopContext';
import * as svc from '../lib/services';
import { errorMessage } from '../lib/api';
import { colors } from '../lib/theme';
import { Button, EmptyState, Input, T } from '../components/ui';
import { PASSWORD_HINT, strongPassword } from './register';

export default function ProfileScreen() {
    const router = useRouter();
    const { user, setUser, logout, showToast } = useShop();
    const [typed, setName] = useState(null);
    const name = typed ?? user?.name ?? '';
    const [current, setCurrent] = useState('');
    const [next, setNext] = useState('');
    const [busy, setBusy] = useState('');

    if (!user) return <EmptyState icon="person-outline" title="Sign in first" actionTitle="Sign in" onAction={() => router.replace('/login')} />;

    const run = async (key, action) => {
        setBusy(key);
        try { await action(); } catch (e) { showToast(errorMessage(e, "That didn't save. Please try again."), 'error'); }
        setBusy('');
    };
    const saveName = () => run('name', async () => {
        const saved = await svc.updateProfile({ name: name.trim() });
        setUser((u) => ({ ...u, ...saved }));
        showToast('Name saved', 'success');
    });
    const savePassword = () => run('password', async () => {
        await svc.changePassword({ currentPassword: current, newPassword: next });
        await logout();
        router.replace('/login');
        showToast('Password changed. Please sign in with the new one', 'success');
    });

    return (
        <ScrollView style={{ backgroundColor: colors.white }} contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 14 }} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
            <Input label="Your name" value={name} onChangeText={setName} />
            <Input label="Email" value={user.email} editable={false} hint="To change your email, contact us" />
            <Button title="Save name" onPress={saveName} loading={busy === 'name'} disabled={!name.trim() || name.trim() === user.name} />
            <View style={{ borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 22, marginTop: 14, gap: 14 }}>
                <T w="semi" size={19}>Change password</T>
                <Input label="Password now" value={current} onChangeText={setCurrent} secureTextEntry autoComplete="current-password" />
                <Input label="New password" value={next} onChangeText={setNext} secureTextEntry autoComplete="new-password" hint={PASSWORD_HINT} />
                <Button title="Change password" variant="secondary" onPress={savePassword} loading={busy === 'password'} disabled={!current || !strongPassword(next)} />
            </View>
        </ScrollView>
    );
}
