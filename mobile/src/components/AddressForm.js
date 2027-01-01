import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Button, Chip, Input, LinkText, Sheet, T } from './ui';

const STATES = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala',
    'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
    'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir',
    'Ladakh', 'Lakshadweep', 'Puducherry',
];
const NEEDED = { firstName: 'Enter a first name', lastName: 'Enter a last name', street: 'Enter the house number and street', city: 'Enter the town or city', state: 'Choose a state' };

function check(a) {
    const errors = {};
    for (const [key, message] of Object.entries(NEEDED)) if (!a[key].trim()) errors[key] = message;
    if (a.phone.replace(/\D/g, '').slice(-10).length !== 10) errors.phone = 'Enter a 10 digit mobile number';
    if (!/^[1-9]\d{5}$/.test(a.zipcode.trim())) errors.zipcode = 'Enter a 6 digit PIN code';
    return errors;
}

export function AddressText({ address }) {
    return (
        <View>
            <T w="semi">{address.firstName} {address.lastName}</T>
            <T>{address.street}</T>
            <T>{address.city}, {address.state} {address.zipcode}</T>
            <T>{address.phone}</T>
        </View>
    );
}

// The same form adds a new address and edits an old one.
export default function AddressForm({ initial, name = '', onSave, saveText = 'Save address' }) {
    const [first, ...rest] = name.split(' ');
    const [form, setForm] = useState({ label: 'Home', firstName: first || '', lastName: rest.join(' '), phone: '', street: '', city: '', state: '', zipcode: '', country: 'India', isDefault: false, ...initial });
    const [errors, setErrors] = useState({});
    const [busy, setBusy] = useState(false);
    const [picking, setPicking] = useState(false);
    const set = (key, value) => { setForm((f) => ({ ...f, [key]: value })); setErrors((e) => ({ ...e, [key]: '' })); };
    const bind = (key) => ({ value: form[key], error: errors[key], onChangeText: (v) => set(key, v) });

    const save = async () => {
        const found = check(form);
        setErrors(found);
        if (Object.keys(found).length) return;
        setBusy(true);
        const { label, firstName, lastName, phone, street, city, state, zipcode, country, isDefault } = form;
        await onSave({ label, firstName: firstName.trim(), lastName: lastName.trim(), phone: phone.trim(), street: street.trim(), city: city.trim(), state, zipcode: zipcode.trim(), country: country || 'India', isDefault });
        setBusy(false);
    };

    // Inside a panel the list of states takes the place of the form.
    if (picking) {
        return (
            <View>
                <LinkText title="Back to the address" onPress={() => setPicking(false)} style={{ paddingVertical: 8 }} />
                {STATES.map((s) => <Pressable key={s} onPress={() => { set('state', s); setPicking(false); }} style={{ minHeight: 48, justifyContent: 'center' }}><T w={form.state === s ? 'semi' : 'regular'}>{s}</T></Pressable>)}
            </View>
        );
    }

    return (
        <View style={{ gap: 14 }}>
            <View style={{ flexDirection: 'row', gap: 12 }}>
                <Input label="First name" autoComplete="given-name" style={{ flex: 1 }} {...bind('firstName')} />
                <Input label="Last name" autoComplete="family-name" style={{ flex: 1 }} {...bind('lastName')} />
            </View>
            <Input label="Mobile number" keyboardType="phone-pad" autoComplete="tel" placeholder="98765 43210" hint="The delivery person calls this number" {...bind('phone')} />
            <Input label="House number and street" autoComplete="street-address" {...bind('street')} />
            <View style={{ flexDirection: 'row', gap: 12 }}>
                <Input label="PIN code" keyboardType="number-pad" maxLength={6} autoComplete="postal-code" style={{ flex: 1 }} {...bind('zipcode')} />
                <Input label="Town or city" style={{ flex: 1 }} {...bind('city')} />
            </View>
            <Pressable onPress={() => setPicking(true)} accessibilityRole="button" accessibilityLabel={`State, ${form.state || 'not chosen'}`}>
                <View pointerEvents="none"><Input label="State" editable={false} placeholder="Choose a state" value={form.state} error={errors.state} /></View>
            </Pressable>
            <View style={{ flexDirection: 'row', gap: 8 }}>{['Home', 'Work', 'Other'].map((l) => <Chip key={l} title={l} active={form.label === l} onPress={() => set('label', l)} />)}</View>
            <Button title={saveText} onPress={save} loading={busy} />
        </View>
    );
}

export function AddressSheet({ open, onClose, title, ...form }) {
    return <Sheet open={open} onClose={onClose} title={title}>{open && <AddressForm {...form} />}</Sheet>;
}
