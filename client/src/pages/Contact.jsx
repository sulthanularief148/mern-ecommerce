import { useEffect, useState } from 'react';
import { useShop } from '../context/ShopContext';
import { usePageTitle } from '../context/PageTitle';
import { handleAxiosError } from '../../utils/handleAxiosError';
import { submitContactForm } from '../services/contactApi';
import { Button, Field, Row } from '../components/ui';

const Contact = () => {
    usePageTitle('Contact us');
    const { store, user } = useShop();
    const [form, setForm] = useState({ name: '', email: '', message: '' });
    const [busy, setBusy] = useState(false);
    const [note, setNote] = useState(null);
    useEffect(() => { if (user) setForm((f) => ({ ...f, name: f.name || user.name, email: f.email || user.email })); }, [user]);
    const bind = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

    const submit = async (e) => {
        e.preventDefault();
        setBusy(true);
        setNote(null);
        try {
            await submitContactForm(form);
            setNote({ ok: true, text: 'Message sent. We will reply by email.' });
            setForm((f) => ({ ...f, message: '' }));
        } catch (error) {
            setNote({ ok: false, text: handleAxiosError(error, `Your message didn't send. You can also call ${store.phone}.`) });
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="page max-w-5xl pt-5 md:pt-10">
            <h2 className="display mb-8 hidden text-4xl md:block">Contact us</h2>
            <div className="grid gap-10 md:grid-cols-2 md:gap-16">
                <div className="divide-y divide-line">
                    <Row icon="phone" title={store.phone} note="Call us" href={`tel:${store.phone.replace(/\s/g, '')}`} />
                    <Row icon="mail" title={store.email} note="Email us" href={`mailto:${store.email}`} />
                    <Row icon="pin" title={store.address} note="Open in maps" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.address)}`} />
                </div>
                <form onSubmit={submit} className="space-y-4">
                    <h3 className="text-xl font-semibold">Send a message</h3>
                    <Field label="Your name" required autoComplete="name" {...bind('name')} />
                    <Field label="Email" type="email" required autoComplete="email" {...bind('email')} />
                    <Field as="textarea" label="How can we help?" required minLength={10} maxLength={2000} placeholder="If it's about an order, add the order number" {...bind('message')} />
                    <Button type="submit" busy={busy} className="w-full">Send message</Button>
                    {note && <p role="status" className={`rounded-lg p-3.5 font-medium ${note.ok ? 'bg-leaf-50 text-leaf-700' : 'bg-madder-50 text-madder-700'}`}>{note.text}</p>}
                </form>
            </div>
        </div>
    );
};

export default Contact;
