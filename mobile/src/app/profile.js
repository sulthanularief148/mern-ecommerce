import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useShop } from '../context/ShopContext';
import * as svc from '../lib/services';
import { errorMessage } from '../lib/api';
import { Button, Card, Input } from '../components/ui';
import { colors } from '../lib/theme';

export default function ProfileScreen() {
    const router = useRouter();
    const { user, setUser, logout, showToast } = useShop();
    const [name, setName] = useState(user?.name || '');
    const [savingName, setSavingName] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [savingPassword, setSavingPassword] = useState(false);

    if (!user) return null;

    const saveName = async () => {
        if (!name.trim()) return;
        setSavingName(true);
        try {
            setUser({ ...user, ...(await svc.updateProfile({ name: name.trim() })) });
            showToast('Name updated', 'success');
        } catch (e) {
            showToast(errorMessage(e), 'error');
        } finally {
            setSavingName(false);
        }
    };

    const savePassword = async () => {
        if (!currentPassword || !newPassword) return showToast('Fill in both passwords', 'error');
        setSavingPassword(true);
        try {
            await svc.changePassword({ currentPassword, newPassword });
            showToast('Password changed. Please log in again.', 'success');
            await logout();
            router.replace('/login');
        } catch (e) {
            showToast(errorMessage(e), 'error');
        } finally {
            setSavingPassword(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
            <Card>
                <Input label="Full name" value={name} onChangeText={setName} />
                <Input label="Email" value={user.email} editable={false} />
                <Button title="Save name" onPress={saveName} loading={savingName} />
            </Card>
            <Card style={{ marginTop: 16 }}>
                <Text style={{ fontSize: 15, fontWeight: '600', color: colors.ink, marginBottom: 10 }}>Change password</Text>
                <Input label="Current password" value={currentPassword} onChangeText={setCurrentPassword} secureTextEntry />
                <Input label="New password" value={newPassword} onChangeText={setNewPassword} secureTextEntry />
                <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 10 }}>
                    At least 8 characters, with a capital letter, a small letter, a number and a symbol.
                </Text>
                <Button title="Change password" variant="outline" onPress={savePassword} loading={savingPassword} />
            </Card>
        </ScrollView>
    );
}
