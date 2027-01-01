import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ShopProvider } from '../context/ShopContext';
import { colors } from '../lib/theme';

// The root of the app. Every screen sits inside ShopProvider, so they can
// all read the cart, user and products. "(tabs)" is the bottom tab bar;
// the other screens open on top of it.
export const unstable_settings = { anchor: '(tabs)' };

export default function RootLayout() {
    return (
        <SafeAreaProvider>
            <ShopProvider>
                <StatusBar style="dark" />
                <Stack
                    screenOptions={{
                        headerTransparent: false,
                        headerStyle: { backgroundColor: colors.paper },
                        headerTintColor: colors.ink,
                        headerShadowVisible: false,
                        headerBackTitle: 'Back',
                        contentStyle: { backgroundColor: colors.paper },
                    }}
                >
                    <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                    <Stack.Screen name="product/[id]" options={{ title: '' }} />
                    <Stack.Screen name="login" options={{ title: 'Log in', presentation: 'modal' }} />
                    <Stack.Screen name="register" options={{ title: 'Create account', presentation: 'modal' }} />
                    <Stack.Screen name="forgot-password" options={{ title: 'Forgot password' }} />
                    <Stack.Screen name="checkout" options={{ title: 'Checkout' }} />
                    <Stack.Screen name="pay" options={{ title: 'Secure payment', gestureEnabled: false }} />
                    <Stack.Screen name="orders/index" options={{ title: 'My orders' }} />
                    <Stack.Screen name="orders/[id]" options={{ title: 'Order details' }} />
                    <Stack.Screen name="order-success/[id]" options={{ title: 'Order placed', headerBackVisible: false, gestureEnabled: false }} />
                    <Stack.Screen name="profile" options={{ title: 'Edit profile' }} />
                    <Stack.Screen name="contact" options={{ title: 'Contact us' }} />
                </Stack>
            </ShopProvider>
        </SafeAreaProvider>
    );
}
