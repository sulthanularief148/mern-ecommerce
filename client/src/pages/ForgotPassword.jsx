import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageTitle } from '../context/PageTitle';
import { handleAxiosError } from '../../utils/handleAxiosError';
import { forgotPassword } from '../services/authApi';
import AuthPage from '../components/AuthPage';
import { Button, Field } from '../components/ui';

const ForgotPassword = () => {
    usePageTitle('Forgot password');
    const [email, setEmail] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [sent, setSent] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setBusy(true);
        setError('');
        try {
            await forgotPassword(email.trim());
            setSent(true);
        } catch (err) {
            setError(handleAxiosError(err, "That didn't send. Please try again."));
        } finally {
            setBusy(false);
        }
    };

    if (sent) return <AuthPage title="Check your email" note={`If ${email.trim()} has an account here, a link to set a new password is on its way.`}><Button to="/login" className="w-full">Back to sign in</Button></AuthPage>;
    return (
        <AuthPage title="Forgot your password?" note="Enter your email and we'll send you a link to set a new one.">
            <form onSubmit={submit} className="space-y-4">
                <Field label="Email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
                <Button type="submit" busy={busy} className="w-full">Send the link</Button>
            </form>
            <p className="mt-6 text-center"><Link to="/login" className="font-semibold text-indigo-600">Back to sign in</Link></p>
        </AuthPage>
    );
};

export default ForgotPassword;
