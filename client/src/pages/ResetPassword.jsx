import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { usePageTitle } from '../context/PageTitle';
import { PASSWORD_HINT, passwordOk } from '../lib/password';
import { handleAxiosError } from '../../utils/handleAxiosError';
import { resetPassword } from '../services/authApi';
import AuthPage from '../components/AuthPage';
import { Button, Field } from '../components/ui';

const ResetPassword = () => {
    usePageTitle('New password');
    const navigate = useNavigate();
    const token = useSearchParams()[0].get('token');
    const [password, setPassword] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    if (!token) return <AuthPage title="This link is not complete" note="Open the link from your email again, or ask for a new one."><Button to="/forgot-password" className="w-full">Send a new link</Button></AuthPage>;

    const submit = async (e) => {
        e.preventDefault();
        if (!passwordOk(password)) { setError(PASSWORD_HINT); return; }
        setBusy(true);
        try {
            await resetPassword({ token, newPassword: password });
            toast.success('Password changed. Sign in with the new one');
            navigate('/login');
        } catch (err) {
            setError(handleAxiosError(err, "That didn't work. Please try again."));
            setBusy(false);
        }
    };

    return (
        <AuthPage title="Set a new password">
            <form onSubmit={submit} noValidate className="space-y-4">
                <Field label="New password" type="password" autoComplete="new-password" value={password} onChange={(e) => { setPassword(e.target.value); setError(''); }} error={error} hint={PASSWORD_HINT} />
                <Button type="submit" busy={busy} className="w-full">Save password</Button>
            </form>
        </AuthPage>
    );
};

export default ResetPassword;
