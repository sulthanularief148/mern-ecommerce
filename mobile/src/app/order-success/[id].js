import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fetchMyOrder } from '../../lib/services';
import { estimatedDeliveryDate, money, orderNo } from '../../lib/checkout';
import { colors } from '../../lib/theme';
import Fabric from '../../components/Fabric';
import { AddressText } from '../../components/AddressForm';
import { Button, T } from '../../components/ui';

export default function OrderSuccessScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const [order, setOrder] = useState(null);
    useEffect(() => { fetchMyOrder(id).then(setOrder).catch(() => {}); }, [id]);

    return (
        <ScrollView style={{ backgroundColor: colors.white }} contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
            <Fabric weave="leaf" scale={1.4} tooth={18} top={false} style={{ paddingTop: insets.top + 36, paddingBottom: 52, paddingHorizontal: 16 }}>
                <View style={{ backgroundColor: colors.white, padding: 20 }}>
                    <T w="display" size={30} color={colors.leaf}>Thank you! Your order is placed</T>
                    <T style={{ marginTop: 8 }}>Order number <T w="bold">{orderNo(id)}</T></T>
                </View>
            </Fabric>
            <View style={{ padding: 16, gap: 20 }}>
                {order && (
                    <>
                        <View><T w="semi" size={18}>Arrives {estimatedDeliveryDate(order.deliveryMethod)}</T><T color={colors.muted}>{order.paymentMethod === 'COD' && !order.payment ? `Keep ${money(order.amount)} ready to pay on delivery` : `${money(order.amount)} paid`}</T></View>
                        <View><T w="semi" size={18} style={{ marginBottom: 4 }}>Deliver to</T><AddressText address={order.address} /></View>
                    </>
                )}
                <View style={{ gap: 12, marginTop: 6 }}>
                    <Button title="Follow this order" onPress={() => router.replace(`/orders/${id}`)} />
                    <Button title="Keep shopping" variant="quiet" onPress={() => router.replace('/')} />
                </View>
            </View>
        </ScrollView>
    );
}
