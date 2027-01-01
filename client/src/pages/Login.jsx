import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useShop } from '../context/ShopContext';
import { usePageTitle } from '../context/PageTitle';
import { PASSWORD_HINT, passwordOk } from '../lib/password';
import { handleAxiosError } from '../../utils/handleAxiosError';
import * as authApi from '../services/authApi';
import AuthPage from '../components/AuthPage';
import { Button, Field } from '../components/ui';

/* global __DEMO__ */
const Login = () => {
    const navigate = useNavigate();
    const { user, setUser, cartCount } = useShop();
    const [params] = useSearchParams();
    const ref = params.get('ref') || '';
    // Only ever go back to a page of this store.
    const asked = params.get('next') || '/account';
    const next = asked.startsWith('/') && !asked.startsWith('//') ? asked : '/account';
    const [joining, setJoining] = useState(Boolean(ref) || params.get('new') === '1');
    const [form, setForm] = useState({ name: '', email: '', password: '', referralCode: ref });
    const [errors, setErrors] = useState({});
    const [busy, setBusy] = useState(false);
    usePageTitle(joining ? 'Create account' : 'Sign in');

    useEffect(() => { if (user) navigate(next, { replace: true }); }, [user, next, navigate]);

    const bind = (key) => ({ value: form[key], error: errors[key], onChange: (e) => { setForm({ ...form, [key]: e.target.value }); setErrors({}); } });

    const submit = async (e) => {
        e.preventDefault();
        const found = {};
        if (joining && !form.name.trim()) found.name = 'Enter your name';
        if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) found.email = 'Enter an email like name@example.com';
        if (!form.password) found.password = 'Enter your password';
        else if (joining && !passwordOk(form.password)) found.password = PASSWORD_HINT;
        setErrors(found);
        if (Object.keys(found).length) return;
        setBusy(true);
        try {
            const signedIn = joining ? await authApi.register({ ...form, name: form.name.trim(), email: form.email.trim() }) : await authApi.login({ email: form.email.trim(), password: form.password });
            setUser(signedIn);
            toast.success(joining ? 'Your account is ready' : `Welcome back, ${signedIn.name.split(' ')[0]}`);
        } catch (error) {
            setErrors({ form: handleAxiosError(error, "That didn't work. Please try again.") });
            setBusy(false);
        }
    };

    return (
        <AuthPage title={joining ? 'Create your account' : 'Sign in'} note={next === '/checkout' || cartCount > 0 ? 'Your bag comes with you.' : joining ? 'For faster checkout and order updates.' : 'To see your orders and saved items.'}>
            <form onSubmit={submit} noValidate className="space-y-4">
                {joining && <Field label="Your name" autoComplete="name" {...bind('name')} />}
                <Field label="Email" type="email" inputMode="email" autoComplete="email" {...bind('email')} />
                <Field label="Password" type="password" autoComplete={joining ? 'new-password' : 'current-password'} hint={joining ? PASSWORD_HINT : undefined} {...bind('password')} />
                {joining && <Field label="Referral code (optional)" autoComplete="off" {...bind('referralCode')} />}
                {!joining && <p className="text-right"><Link to="/forgot-password" className="inline-block py-1 font-medium text-indigo-600">Forgot your password?</Link></p>}
                {errors.form && <p role="alert" className="rounded-lg bg-madder-50 p-3.5 font-medium text-madder-700">{errors.form}</p>}
                <Button type="submit" busy={busy} className="w-full">{joining ? 'Create account' : 'Sign in'}</Button>
            </form>
            {__DEMO__ && <Button variant="quiet" className="mt-3 w-full" onClick={async () => setUser(await authApi.login({ email: 'asha@example.com', password: '' }))}>Look around as a sample shopper</Button>}
            {joining && <p className="mt-4 text-sm text-muted">By creating an account you agree to our <Link to="/terms" className="underline">terms</Link> and <Link to="/privacy-policy" className="underline">privacy policy</Link>.</p>}
            <p className="mt-8 border-t border-line pt-5 text-center">{joining ? 'Already have an account?' : 'New here?'} <button type="button" onClick={() => { setJoining(!joining); setErrors({}); }} className="py-2 font-semibold text-indigo-600 underline underline-offset-4">{joining ? 'Sign in' : 'Create an account'}</button></p>
        </AuthPage>
    );
};

export default Login;
