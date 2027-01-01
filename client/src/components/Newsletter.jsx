import { useState } from 'react';
import { subscribe } from '../services/newsletterApi';
import { handleAxiosError } from '../../utils/handleAxiosError';
import { Button } from './ui';

const Newsletter = () => {
    const [email, setEmail] = useState('');
    const [busy, setBusy] = useState(false);
    const [note, setNote] = useState(null);

    const submit = async (e) => {
        e.preventDefault();
        setBusy(true);
        setNote(null);
        try {
            setNote({ ok: true, text: await subscribe(email.trim()) });
            setEmail('');
        } catch (error) {
            setNote({ ok: false, text: handleAxiosError(error, "That didn't go through. Please try again.") });
        } finally {
            setBusy(false);
        }
    };

    return (
        <section aria-labelledby="newsletter" className="grid gap-5 rounded-swatch bg-indigo-50 px-5 py-8 md:grid-cols-2 md:items-center md:px-10 md:py-12">
            <div>
                <h2 id="newsletter" className="display text-2xl md:text-3xl">New arrivals in your inbox</h2>
                <p className="mt-2 text-muted">An email when new clothes or a sale go up. Nothing else.</p>
            </div>
            <form onSubmit={submit}>
                <div className="flex gap-2">
                    <input
                        type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" aria-label="Your email" autoComplete="email"
                        className="min-h-12 min-w-0 flex-1 rounded-lg border border-indigo-200 bg-white px-4 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                    />
                    <Button type="submit" busy={busy}>Sign up</Button>
                </div>
                <p role="status" className={`mt-2 min-h-6 text-[15px] ${note?.ok === false ? 'text-madder-600' : 'text-leaf-700'}`}>{note?.text}</p>
            </form>
        </section>
    );
};

export default Newsletter;
