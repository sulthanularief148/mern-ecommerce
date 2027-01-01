import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../../context/ShopContext';
import { colors, fonts } from '../../lib/theme';

// The bottom tab bar: Home, Shop, Bag, Saved, Account.
export default function TabLayout() {
    const { cartCount, wishlist } = useShop();
    const icon = (name) => {
        const TabIcon = ({ color, focused }) => <Ionicons name={focused ? name : `${name}-outline`} size={25} color={color} />;
        return TabIcon;
    };
    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: colors.indigo,
                tabBarInactiveTintColor: colors.muted,
                tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 13 },
                tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.line },
                tabBarBadgeStyle: { backgroundColor: colors.madder, color: colors.white, fontFamily: fonts.semi, fontSize: 11 },
                headerStyle: { backgroundColor: colors.white },
                headerTitleAlign: 'left',
                headerTitleStyle: { fontFamily: fonts.display, fontSize: 24 },
                headerShadowVisible: false,
                headerTintColor: colors.ink,
                sceneStyle: { backgroundColor: colors.white },
            }}
        >
            <Tabs.Screen name="index" options={{ title: 'Home', headerShown: false, tabBarIcon: icon('home') }} />
            <Tabs.Screen name="shop" options={{ title: 'Shop', headerShown: false, tabBarIcon: icon('shirt') }} />
            <Tabs.Screen name="cart" options={{ title: 'Bag', tabBarIcon: icon('bag-handle'), tabBarBadge: cartCount || undefined }} />
            <Tabs.Screen name="wishlist" options={{ title: 'Saved', tabBarIcon: icon('heart'), tabBarBadge: wishlist.length || undefined }} />
            <Tabs.Screen name="account" options={{ title: 'Account', tabBarIcon: icon('person') }} />
        </Tabs>
    );
}
