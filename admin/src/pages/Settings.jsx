import { useCallback, useState } from 'react';
import { useAction, usePageTitle } from '../context';
import { api } from '../lib/apiClient';
import { useLoad } from '../lib/useLoad';
import { Loaded, Tag } from '../components/bits';
import { Button, Field, Panel, Switch } from '../components/ui';

const NUMBERS = ['taxRatePercent', 'standardShippingFee', 'expressShippingFee', 'freeShippingThreshold', 'pointsPerCurrencyUnit', 'pointValueInCurrency', 'referralSignupBonusPoints', 'referralBonusPoints'];
const TEXTS = ['storeName', 'supportEmail', 'supportPhone', 'address', 'socialInstagram', 'socialFacebook', 'announcement'];

const Online = ({ name, ready }) => <p className="flex items-center justify-between py-2"><span className="font-medium">{name}</span>{ready ? <Tag tone="good">Ready</Tag> : <Tag tone="off">Not set up</Tag>}</p>;

const Form = ({ settings, methods, reload }) => {
    const [run, busy] = useAction();
    const [form, setForm] = useState(() => ({ ...Object.fromEntries([...NUMBERS, ...TEXTS].map((k) => [k, String(settings[k] ?? '')])), codEnabled: settings.codEnabled !== false }));
    const bind = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });
    const number = (key, label, more) => <Field label={label} type="number" inputMode="decimal" min="0" step="any" required {...bind(key)} {...more} />;
    const save = async (e) => {
        e.preventDefault();
        const payload = { codEnabled: form.codEnabled };
        TEXTS.forEach((k) => { payload[k] = form[k].trim(); });
        NUMBERS.forEach((k) => { payload[k] = Number(form[k]); });
        if (await run(() => api.patch('/api/settings', payload), { done: 'Settings saved. The store uses them now' })) reload();
    };
    return (
        <form onSubmit={save} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start">
                <Panel title="Message on the home page"><Field label="Shown at the top of the store" maxLength={160} placeholder="Free delivery this week" hint="Leave it empty to hide it" {...bind('announcement')} /></Panel>
                <Panel title="Payment"><Switch checked={form.codEnabled} onChange={(v) => setForm({ ...form, codEnabled: v })} label="Cash on delivery" note="Shoppers can pay when it arrives" />{methods && <div className="mt-1 border-t border-line pt-1"><Online name="Razorpay (UPI, cards)" ready={methods.razorpay} /><Online name="Stripe (cards)" ready={methods.stripe} /><p className="text-sm text-muted">Online payment needs its keys added on the server first.</p></div>}</Panel>
                <Panel title="Delivery and tax"><div className="grid grid-cols-2 gap-3">{number('standardShippingFee', 'Standard delivery (₹)')}{number('expressShippingFee', 'Express delivery (₹)')}{number('freeShippingThreshold', 'Free delivery over (₹)')}{number('taxRatePercent', 'Tax (%)', { max: 100 })}</div></Panel>
                <Panel title="Points"><div className="grid grid-cols-2 gap-3">{number('pointsPerCurrencyUnit', 'Points for each ₹1')}{number('pointValueInCurrency', 'One point is worth (₹)')}{number('referralSignupBonusPoints', 'For joining by invite', { step: 1 })}{number('referralBonusPoints', 'For inviting a friend', { step: 1 })}</div></Panel>
                <Panel title="Your store" className="space-y-4"><Field label="Store name" required maxLength={120} {...bind('storeName')} /><Field label="Phone" type="tel" maxLength={30} {...bind('supportPhone')} /><Field label="Email" type="email" required {...bind('supportEmail')} /><Field as="textarea" label="Address" maxLength={300} {...bind('address')} /></Panel>
                <Panel title="Social pages" className="space-y-4"><Field label="Instagram link" inputMode="url" placeholder="https://instagram.com/yourstore" {...bind('socialInstagram')} /><Field label="Facebook link" inputMode="url" {...bind('socialFacebook')} /></Panel>
            </div>
            <Button type="submit" busy={Boolean(busy)} className="w-full lg:w-auto lg:px-10">Save settings</Button>
        </form>
    );
};

const Settings = () => {
    usePageTitle('Settings');
    const state = useLoad(useCallback(async () => {
        const [settings, open] = await Promise.all([api.get('/api/settings'), api.get('/api/settings/public').catch(() => null)]);
        return { settings: settings.data.data.settings, methods: open?.data.data.settings.paymentMethods };
    }, []));
    return <Loaded state={state}>{(d) => <Form {...d} reload={state.reload} />}</Loaded>;
};

export default Settings;
