import { useState } from 'react';
import { api, setAccessToken } from '../lib/apiClient';
import { handleAxiosError } from '../../utils/handleAxiosError';
import { LogoMark } from '../components/Logo';
import { Button, Field } from '../components/ui';

/* global __DEMO__ */
const Login = ({ onSignIn, isAdmin, offline, onRetry }) => {
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const signIn = async (details) => {
        setBusy(true);
        setError('');
        try {
            const { user, accessToken } = (await api.post('/api/auth/login', details)).data.data;
            if (!isAdmin(user)) {
                setError('This account is a shopper account. Sign in with an admin account.');
                api.post('/api/auth/logout').catch(() => {});
                setBusy(false);
                return;
            }
            setAccessToken(accessToken);
            onSignIn(user);
        } catch (err) {
            setError(handleAxiosError(err, "That didn't work. Please try again."));
            setBusy(false);
        }
    };

    return (
        <div className="min-h-dvh bg-ink md:grid md:place-items-center">
            <div className="mx-auto w-full max-w-md px-5 pb-10 pt-[max(4rem,env(safe-area-inset-top))] md:pt-10">
                <LogoMark onDark className="h-16 w-[72px]" />
                <h1 className="display mt-6 text-3xl text-white">Webfarm&rsquo;s Wear admin</h1>
                {offline && <div className="mt-5 rounded-lg bg-turmeric-100 p-4"><p>Can&rsquo;t reach the store&rsquo;s server. Check your internet.</p><button type="button" onClick={onRetry} className="mt-1 py-1 font-semibold text-indigo-600 underline">Try again</button></div>}
                <form onSubmit={(e) => { e.preventDefault(); signIn({ email: form.email.trim(), password: form.password }); }} className="mt-6 space-y-4 rounded-lg bg-white p-5">
                    <Field label="Email" type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                    <Field label="Password" type="password" required autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                    {error && <p role="alert" className="rounded-lg bg-madder-50 p-3 font-medium text-madder-700">{error}</p>}
                    <Button type="submit" busy={busy} className="w-full">Sign in</Button>
                    {__DEMO__ && <Button variant="quiet" className="w-full" onClick={() => signIn({ email: 'demo@example.com', password: 'demo' })}>Look around with sample data</Button>}
                </form>
            </div>
        </div>
    );
};

export default Login;
