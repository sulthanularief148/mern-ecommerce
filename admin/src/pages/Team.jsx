import { useCallback, useState } from 'react';
import { useAction, useAdmin, usePageTitle } from '../context';
import { api } from '../lib/apiClient';
import { useLoad } from '../lib/useLoad';
import { Loaded, Tag } from '../components/bits';
import { Button, Field, Panel } from '../components/ui';

const Team = () => {
    usePageTitle('Admins');
    const { user, confirm } = useAdmin();
    const [run, busy] = useAction();
    const [email, setEmail] = useState('');
    const state = useLoad(useCallback(async () => (await api.get('/api/admin-users')).data.data.admins, []));
    const add = async (e) => {
        e.preventDefault();
        if (!await confirm({ title: 'Make this person an admin?', text: `${email.trim()} will be able to see all orders and customers, and change products and prices.`, yes: 'Make admin', safe: true })) return;
        if (await run(() => api.post('/api/admin-users/promote', { email: email.trim() }), { done: 'Added. They sign in again to start', key: 'add' })) { setEmail(''); state.reload(); }
    };
    const remove = async (a) => { if (await confirm({ title: `Remove ${a.name} as admin?`, text: 'They keep their shopper account but can no longer open this panel.', yes: 'Remove', no: 'Keep' }) && await run(() => api.delete(`/api/admin-users/${a.id}`), { done: 'Removed as admin' })) state.reload(); };
    return (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start">
            <Loaded state={state}>{(admins) => <Panel title="Who can open this panel"><ul className="divide-y divide-line">{admins.map((a) => <li key={a.id} className="flex items-center gap-3 py-3"><div className="min-w-0 flex-1"><p className="truncate font-medium">{a.name}{a.id === user.id && ' (you)'}</p><p className="truncate text-sm text-muted">{a.email}</p></div>{a.role === 'SUPER_ADMIN' ? <Tag>Owner</Tag> : a.id !== user.id && <Button size="sm" variant="quiet" onClick={() => remove(a)}>Remove</Button>}</li>)}</ul></Panel>}</Loaded>
            <Panel title="Add an admin"><form onSubmit={add} className="space-y-4"><Field label="Their email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} hint="They need an account in your store first" /><Button type="submit" busy={busy === 'add'} className="w-full">Make admin</Button></form></Panel>
        </div>
    );
};

export default Team;
