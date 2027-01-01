import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useShop } from '../context/ShopContext';
import { usePageTitle } from '../context/PageTitle';
import { PASSWORD_HINT, passwordOk } from '../lib/password';
import { useSignedIn } from '../lib/useSignedIn';
import { handleAxiosError } from '../../utils/handleAxiosError';
import * as authApi from '../services/authApi';
import { Button, Field } from '../components/ui';

const Details = () => {
    usePageTitle('Name and password');
    const ready = useSignedIn();
    const { user, setUser, logout } = useShop();
    const [name, setName] = useState('');
    const [pass, setPass] = useState({ current: '', next: '' });
    const [error, setError] = useState('');
    const [busy, setBusy] = useState('');
    useEffect(() => { if (user) setName(user.name); }, [user]);
    if (!ready) return null;

    const saveName = async (e) => {
        e.preventDefault();
        setBusy('name');
        try { setUser(await authApi.updateProfile({ name: name.trim() })); toast.success('Name saved'); } catch (err) { toast.error(handleAxiosError(err, "Your name didn't save. Please try again.")); }
        setBusy('');
    };
    const savePassword = async (e) => {
        e.preventDefault();
        if (!passwordOk(pass.next)) { setError(PASSWORD_HINT); return; }
        setBusy('pass');
        try {
            await authApi.changePassword({ currentPassword: pass.current, newPassword: pass.next });
            toast.success('Password changed. Sign in with the new one');
            await logout();
        } catch (err) { setError(handleAxiosError(err, "That didn't work. Please try again.")); setBusy(''); }
    };

    return (
        <div className="page max-w-md space-y-10 pt-5 md:mx-auto md:pt-12">
            <form onSubmit={saveName} className="space-y-4">
                <Field label="Your name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
                <Field label="Email" value={user.email} disabled readOnly hint="Your email can't be changed here" />
                <Button type="submit" busy={busy === 'name'} disabled={!name.trim() || name.trim() === user.name} className="w-full">Save name</Button>
            </form>
            <form onSubmit={savePassword} noValidate className="space-y-4 border-t border-line pt-8">
                <h2 className="text-xl font-semibold">Change your password</h2>
                <Field label="Password now" type="password" autoComplete="current-password" value={pass.current} onChange={(e) => setPass({ ...pass, current: e.target.value })} />
                <Field label="New password" type="password" autoComplete="new-password" value={pass.next} hint={PASSWORD_HINT} error={error} onChange={(e) => { setPass({ ...pass, next: e.target.value }); setError(''); }} />
                <p className="text-sm text-muted">You will be signed out on all your devices.</p>
                <Button type="submit" variant="secondary" busy={busy === 'pass'} disabled={!pass.current || !pass.next} className="w-full">Change password</Button>
            </form>
        </div>
    );
};

export default Details;
