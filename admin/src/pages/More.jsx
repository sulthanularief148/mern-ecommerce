import { useAdmin, usePageTitle } from '../context';
import { menuFor, STORE_URL } from '../components/layout/menu';
import { Button, Row } from '../components/ui';

const More = () => {
    usePageTitle('More');
    const { user, logout } = useAdmin();
    return (
        <div className="space-y-6">
            {menuFor(user).map((group) => <section key={group.title}><h2 className="mb-1 text-sm font-medium text-muted">{group.title}</h2><div className="divide-y divide-line">{group.items.map((i) => <Row key={i.to} icon={i.icon} title={i.label} to={i.to} />)}</div></section>)}
            <section className="border-t border-line pt-4"><Row icon="open" title="Open the store" href={STORE_URL} /><p className="mt-3 text-muted">Signed in as {user.name}, {user.email}</p><Button variant="quiet" onClick={logout} className="mt-3 w-full">Sign out</Button></section>
        </div>
    );
};

export default More;
