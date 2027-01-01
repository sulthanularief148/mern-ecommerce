import { useEffect, useState } from 'react';
import { useShop } from '../context/ShopContext';
import { usePageTitle } from '../context/PageTitle';
import { INFO_LINKS, POLICY_LINKS } from '../constant/store';
import { money } from '../constant/checkout';
import { fetchLoyaltySummary } from '../services/loyaltyApi';
import Fabric from '../components/Fabric';
import { Button, Row } from '../components/ui';

const Group = ({ title, children }) => <section><h3 className="mb-1 text-lg font-semibold">{title}</h3><div className="divide-y divide-line">{children}</div></section>;

const Account = () => {
    usePageTitle('Account');
    const { user, authReady, logout, store } = useShop();
    const [points, setPoints] = useState(null);
    useEffect(() => { if (user) fetchLoyaltySummary().then(setPoints).catch(() => {}); }, [user]);

    return (
        <div className="page max-w-5xl pt-4 md:pt-10">
            <h2 className="display mb-8 hidden text-4xl md:block">Account</h2>
            {!authReady ? <div className="skeleton h-36 rounded-swatch" /> : user ? (
                <Fabric weave="indigo" teeth={22} depth={6} className="p-4 py-5 md:p-7">
                    <div className="flex items-end justify-between gap-4 bg-white p-4 md:p-6">
                        <div className="min-w-0"><p className="display truncate text-2xl">{user.name}</p><p className="truncate text-muted">{user.email}</p></div>
                        {points && <div className="shrink-0 text-right"><p className="price text-2xl font-bold text-indigo-600">{points.balance}</p><p className="text-sm text-muted">points, worth {money(points.balance * points.pointValueInCurrency)}</p></div>}
                    </div>
                </Fabric>
            ) : (
                <Fabric weave="indigo" teeth={22} depth={6} className="p-4 py-5 md:p-7">
                    <div className="bg-white p-5 md:p-7"><p className="display text-2xl">Sign in to your account</p><p className="mt-1 text-muted">See your orders, save addresses and collect points.</p><div className="mt-4 flex gap-3"><Button to="/login">Sign in</Button><Button to="/login?new=1" variant="secondary">Create account</Button></div></div>
                </Fabric>
            )}
            <div className="mt-8 grid gap-8 md:grid-cols-2 md:gap-14">
                <Group title="Shopping">
                    <Row icon="box" title="My orders" note="Track, cancel, return or buy again" to="/orders" />
                    <Row icon="heart" title="Saved items" to="/wishlist" />
                    <Row icon="pin" title="Addresses" to="/account/addresses" />
                    <Row icon="gift" title="Points and invite a friend" to="/account/points" />
                    <Row icon="user" title="Name and password" to="/account/details" />
                </Group>
                <Group title="Help">
                    {INFO_LINKS.map((l, i) => <Row key={l.to} icon={['help', 'mail', 'shop'][i]} title={l.label} to={l.to} />)}
                    <Row icon="phone" title={`Call ${store.phone}`} href={`tel:${store.phone.replace(/\s/g, '')}`} />
                </Group>
            </div>
            <div className="mt-8 md:hidden"><Group title="Policies">{POLICY_LINKS.map((l) => <Row key={l.to} title={l.label} to={l.to} />)}</Group></div>
            {user && <Button variant="quiet" onClick={logout} className="mt-8 w-full md:w-auto">Sign out</Button>}
        </div>
    );
};

export default Account;
