import { useState } from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../context/ShopContext';
import { money } from '../lib/checkout';
import { colors, radius } from '../lib/theme';
import { Button, Input, LinkText, T } from './ui';

export default function CouponBox() {
    const { appliedCoupon, applyCoupon, removeCoupon } = useShop();
    const [code, setCode] = useState('');
    const [busy, setBusy] = useState(false);
    const apply = async () => {
        setBusy(true);
        await applyCoupon(code.trim());
        setBusy(false);
    };
    if (appliedCoupon) {
        return (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.leafSoft, borderRadius: radius.button, padding: 14 }}>
                <Ionicons name="pricetag" size={18} color={colors.leaf} />
                <T style={{ flex: 1 }}><T w="semi">{appliedCoupon.code}</T> saves you {money(appliedCoupon.discountAmount)}</T>
                <LinkText title="Remove" onPress={removeCoupon} />
            </View>
        );
    }
    return (
        <View style={{ flexDirection: 'row', gap: 10 }}>
            <Input placeholder="Coupon code" value={code} onChangeText={setCode} autoCapitalize="characters" autoCorrect={false} style={{ flex: 1 }} />
            <Button title="Apply" variant="secondary" onPress={apply} loading={busy} disabled={!code.trim()} />
        </View>
    );
}
