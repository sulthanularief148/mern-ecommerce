import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { money } from '../constant/checkout';
import Icon from './Icon';
import { Button } from './ui';

const CouponBox = () => {
    const { user, appliedCoupon, couponLoading, applyCoupon, removeCoupon } = useShop();
    const { pathname } = useLocation();
    const [code, setCode] = useState('');

    if (appliedCoupon) {
        return (
            <div className="flex items-center gap-3 rounded-lg bg-leaf-50 p-3 pl-4">
                <Icon name="check" className="h-5 w-5 text-leaf-700" />
                <p className="flex-1"><b className="font-semibold">{appliedCoupon.code}</b> saves you {money(appliedCoupon.discountAmount)}</p>
                <button type="button" onClick={removeCoupon} className="p-2 font-medium text-madder-600">Remove</button>
            </div>
        );
    }
    if (!user) return <Button variant="quiet" to={`/login?next=${pathname}`} className="w-full">Sign in to use a coupon</Button>;
    return (
        <form onSubmit={async (e) => { e.preventDefault(); if (code.trim() && await applyCoupon(code.trim().toUpperCase())) setCode(''); }} className="flex gap-2">
            <input value={code} onChange={(e) => setCode(e.target.value)} aria-label="Coupon code" placeholder="Coupon code" autoCapitalize="characters" autoComplete="off" className="min-h-12 min-w-0 flex-1 rounded-lg border border-line px-4 uppercase outline-none placeholder:normal-case focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
            <Button type="submit" variant="secondary" busy={couponLoading} disabled={!code.trim()}>Apply</Button>
        </form>
    );
};

export default CouponBox;
