import { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useShop } from '../context/ShopContext';
import * as svc from '../lib/services';
import { errorMessage } from '../lib/api';
import { useLoad } from '../lib/useLoad';
import { colors } from '../lib/theme';
import { AddressSheet, AddressText } from '../components/AddressForm';
import { Button, EmptyState, ErrorState, LinkText, Loading, T, Tag } from '../components/ui';

export default function AddressesScreen() {
    const router = useRouter();
    const { user, authReady, showToast } = useShop();
    const { data: addresses, error, reload } = useLoad(svc.fetchAddresses, Boolean(user));
    const [editing, setEditing] = useState(null); // an address, or {} for a new one

    if (authReady && !user) return <EmptyState icon="location-outline" title="Sign in to see your addresses" actionTitle="Sign in" onAction={() => router.push('/login')} />;
    if (error && !addresses) return <ErrorState message={error} onRetry={reload} />;
    if (!addresses) return <Loading rows={2} />;

    const run = async (action, done) => {
        try {
            await action();
            setEditing(null);
            showToast(done, 'success');
            reload();
        } catch (e) {
            showToast(errorMessage(e, "That didn't save. Please try again."), 'error');
        }
    };
    const save = (form) => run(() => (editing.id ? svc.updateAddress(editing.id, form) : svc.createAddress(form)), 'Address saved');
    const remove = (a) => Alert.alert('Delete this address?', `${a.street}, ${a.city}`, [{ text: 'Keep it', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => run(() => svc.deleteAddress(a.id), 'Address deleted') }]);

    return (
        <ScrollView style={{ backgroundColor: colors.white }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
            {addresses.map((a) => (
                <View key={a.id} style={{ paddingBottom: 18, marginBottom: 18, borderBottomWidth: 1, borderBottomColor: colors.line }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 }}><T w="medium" color={colors.indigo}>{a.label}</T>{a.isDefault && <Tag title="Default" />}</View>
                    <AddressText address={a} />
                    <View style={{ flexDirection: 'row', gap: 24, marginTop: 12 }}>
                        <LinkText title="Edit" onPress={() => setEditing(a)} />
                        {!a.isDefault && <LinkText title="Use by default" onPress={() => run(() => svc.updateAddress(a.id, { isDefault: true }), 'Default address changed')} />}
                        <LinkText title="Delete" color={colors.madderDark} onPress={() => remove(a)} />
                    </View>
                </View>
            ))}
            {!addresses.length && <T color={colors.muted} style={{ marginBottom: 18 }}>Save your address once and checking out takes a few taps.</T>}
            <Button title={addresses.length ? 'Add another address' : 'Add an address'} variant={addresses.length ? 'secondary' : 'primary'} onPress={() => setEditing({})} />
            <AddressSheet open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.id ? 'Edit address' : 'New address'} initial={editing?.id ? editing : undefined} name={user?.name} onSave={save} />
        </ScrollView>
    );
}
