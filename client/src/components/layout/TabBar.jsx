import { NavLink } from 'react-router-dom';
import { useShop } from '../../context/ShopContext';
import Icon from '../Icon';
import { Badge } from '../ui';

const TabBar = () => {
    const { cartCount, wishlist } = useShop();
    const tabs = [
        { to: '/', icon: 'home', label: 'Home' },
        { to: '/shop', icon: 'shop', label: 'Shop' },
        { to: '/cart', icon: 'bag', label: 'Bag', count: cartCount },
        { to: '/wishlist', icon: 'heart', label: 'Saved', count: wishlist.length },
        { to: '/account', icon: 'user', label: 'Account' },
    ];
    return (
        <nav aria-label="Main" className="safe-b fixed inset-x-0 bottom-0 z-30 bg-white shadow-bar md:hidden">
            <ul className="grid grid-cols-5">
                {tabs.map(({ to, icon, label, count = 0 }) => (
                    <li key={to}>
                        <NavLink to={to} end={to === '/'} className={({ isActive }) => `flex h-[60px] flex-col items-center justify-center gap-0.5 text-[13px] font-medium ${isActive ? 'text-indigo-600' : 'text-muted'}`}>
                            {({ isActive }) => (
                                <>
                                    <span className="relative px-2">
                                        <Icon name={icon} filled={isActive && icon === 'heart'} />
                                        {count > 0 && <span className="absolute -right-1.5 -top-1"><span className="relative block"><Badge>{count}</Badge></span></span>}
                                    </span>
                                    {label}
                                </>
                            )}
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    );
};

export default TabBar;
