import { useState } from 'react';
import { INDIAN_STATES } from '../constant/store';
import { Button, Field } from './ui';

const BLANK = { label: 'Home', firstName: '', lastName: '', phone: '', street: '', city: '', state: '', zipcode: '', country: 'India', isDefault: false };

const required = { firstName: 'Enter a first name', lastName: 'Enter a last name', street: 'Enter the house number and street', city: 'Enter the town or city', state: 'Choose a state' };

function check(a) {
    const errors = {};
    for (const [key, message] of Object.entries(required)) if (!a[key].trim()) errors[key] = message;
    if (a.phone.replace(/\D/g, '').slice(-10).length !== 10) errors.phone = 'Enter a 10 digit mobile number';
    if (!/^[1-9]\d{5}$/.test(a.zipcode.trim())) errors.zipcode = 'Enter a 6 digit PIN code';
    return errors;
}

const AddressForm = ({ initial, name = '', onSave, saveText = 'Save address', showDefault = true }) => {
    const [first, ...rest] = name.split(' ');
    const [form, setForm] = useState({ ...BLANK, firstName: first || '', lastName: rest.join(' '), ...initial });
    const [errors, setErrors] = useState({});
    const [busy, setBusy] = useState(false);
    const bind = (key) => ({ value: form[key], error: errors[key], onChange: (e) => { setForm({ ...form, [key]: e.target.value }); setErrors({ ...errors, [key]: '' }); } });

    const submit = async (e) => {
        e.preventDefault();
        const found = check(form);
        setErrors(found);
        if (Object.keys(found).length) return;
        setBusy(true);
        const { label, firstName, lastName, phone, street, city, state, zipcode, country, isDefault } = form;
        await onSave({ label: label || 'Home', firstName, lastName, phone, street, city, state, zipcode: zipcode.trim(), country: country || 'India', isDefault });
        setBusy(false);
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
                <Field label="First name" autoComplete="given-name" {...bind('firstName')} />
                <Field label="Last name" autoComplete="family-name" {...bind('lastName')} />
            </div>
            <Field label="Mobile number" type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" hint="The delivery person calls this number" {...bind('phone')} />
            <Field label="House number and street" autoComplete="street-address" {...bind('street')} />
            <div className="grid grid-cols-2 gap-3">
                <Field label="PIN code" inputMode="numeric" maxLength={6} autoComplete="postal-code" {...bind('zipcode')} />
                <Field label="Town or city" autoComplete="address-level2" {...bind('city')} />
            </div>
            <Field as="select" label="State" autoComplete="address-level1" {...bind('state')}>
                <option value="">Choose a state</option>
                {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
                {form.state && !INDIAN_STATES.includes(form.state) && <option>{form.state}</option>}
            </Field>
            <fieldset>
                <legend className="mb-2 text-[15px] font-medium">Save as</legend>
                <div className="flex gap-2">
                    {['Home', 'Work', 'Other'].map((l) => (
                        <label key={l} className={`flex min-h-10 cursor-pointer items-center rounded-full border px-4 font-medium ${form.label === l ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-line'}`}>
                            <input type="radio" name="label" className="sr-only" checked={form.label === l} onChange={() => setForm({ ...form, label: l })} />{l}
                        </label>
                    ))}
                </div>
            </fieldset>
            {showDefault && (
                <label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} className="h-5 w-5 accent-indigo-600" /> Use this one by default</label>
            )}
            <Button type="submit" busy={busy} className="w-full">{saveText}</Button>
        </form>
    );
};

export default AddressForm;
