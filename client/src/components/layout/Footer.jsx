import { Link } from 'react-router-dom';
import { useShop } from '../../context/ShopContext';
import { INFO_LINKS, POLICY_LINKS } from '../../constant/store';
import Fabric from '../Fabric';
import Logo from '../Logo';

const Column = ({ title, children }) => (
    <div>
        <p className="mb-3 font-semibold">{title}</p>
        <ul className="space-y-2 text-white/75 [&_a:hover]:text-white [&_a:hover]:underline">{children}</ul>
    </div>
);

// Shown on larger screens. On phones these links live in the Account tab.
const Footer = () => {
    const { store, categories, settings } = useShop();
    return (
        <footer className="hidden md:block">
            <Fabric weave="indigo" scale={0.6} teeth={60} bottom={false} className="h-8" />
            <div className="bg-indigo-900 text-white">
                <div className="page grid grid-cols-[1.4fr_1fr_1fr_1fr] gap-10 py-14">
                    <div>
                        <Logo onDark />
                        <address className="mt-5 space-y-1 not-italic text-white/75">
                            <p>{store.address}</p>
                            <p><a className="hover:underline" href={`tel:${store.phone.replace(/\s/g, '')}`}>{store.phone}</a></p>
                            <p><a className="hover:underline" href={`mailto:${store.email}`}>{store.email}</a></p>
                        </address>
                        {(settings?.socialInstagram || settings?.socialFacebook) && (
                            <p className="mt-4 flex gap-5 font-medium">
                                {settings.socialInstagram && <a className="hover:underline" href={settings.socialInstagram} target="_blank" rel="noreferrer">Instagram</a>}
                                {settings.socialFacebook && <a className="hover:underline" href={settings.socialFacebook} target="_blank" rel="noreferrer">Facebook</a>}
                            </p>
                        )}
                    </div>
                    <Column title="Shop">
                        <li><Link to="/shop">All clothes</Link></li>
                        {categories.map((c) => <li key={c}><Link to={`/shop?category=${encodeURIComponent(c)}`}>{c}</Link></li>)}
                    </Column>
                    <Column title="Help">
                        <li><Link to="/orders">Track an order</Link></li>
                        {INFO_LINKS.map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}
                    </Column>
                    <Column title="Policies">
                        {POLICY_LINKS.map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}
                    </Column>
                </div>
                <p className="page border-t border-white/15 py-5 text-sm text-white/60">© {new Date().getFullYear()} {store.name}</p>
            </div>
        </footer>
    );
};

export default Footer;
