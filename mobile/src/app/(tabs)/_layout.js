import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../../context/ShopContext';
import { colors } from '../../lib/theme';

// The bottom tab bar: Home, Shop, Wishlist, Cart, Account.
export default function TabLayout() {
    const { cartCount } = useShop();
    const icon = (name) => {
        const TabIcon = ({ color, focused, size }) => (
            <Ionicons name={focused ? name : `${name}-outline`} size={size} color={color} />
        );
        return TabIcon;
    };
    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: colors.accentDark,
                tabBarInactiveTintColor: colors.muted,
                tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.border },
                headerStyle: { backgroundColor: colors.paper },
                headerShadowVisible: false,
                headerTintColor: colors.ink,
                sceneStyle: { backgroundColor: colors.paper },
            }}
        >
            <Tabs.Screen name="index" options={{ title: 'Home', headerShown: false, tabBarIcon: icon('home') }} />
            <Tabs.Screen name="shop" options={{ title: 'Shop', tabBarIcon: icon('grid') }} />
            <Tabs.Screen name="wishlist" options={{ title: 'Wishlist', tabBarIcon: icon('heart') }} />
            <Tabs.Screen
                name="cart"
                options={{
                    title: 'Cart',
                    tabBarIcon: icon('bag'),
                    tabBarBadge: cartCount > 0 ? cartCount : undefined,
                    tabBarBadgeStyle: { backgroundColor: colors.accent, color: '#fff' },
                }}
            />
            <Tabs.Screen name="account" options={{ title: 'Account', tabBarIcon: icon('person') }} />
        </Tabs>
    );
}
