import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ShopProvider } from '../context/ShopContext';
import { AddSheetProvider } from '../components/AddSheet';
import { colors, fonts } from '../lib/theme';

// The root of the app. Every screen sits inside ShopProvider, so they can
// all read the bag, user and products. "(tabs)" is the bottom tab bar; the
// other screens open on top of it.
export const unstable_settings = { anchor: '(tabs)' };

export default function RootLayout() {
    return (
        <SafeAreaProvider>
            <ShopProvider>
                <AddSheetProvider>
                    <StatusBar style="dark" />
                    <Stack
                        screenOptions={{
                            headerStyle: { backgroundColor: colors.white },
                            headerTitleStyle: { fontFamily: fonts.semi, fontSize: 18 },
                            headerTintColor: colors.ink,
                            headerShadowVisible: false,
                            headerBackButtonDisplayMode: 'minimal',
                            contentStyle: { backgroundColor: colors.white },
                        }}
                    >
                        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                        <Stack.Screen name="product/[id]" options={{ title: '' }} />
                        <Stack.Screen name="login" options={{ title: 'Sign in', presentation: 'modal' }} />
                        <Stack.Screen name="register" options={{ title: 'Create account', presentation: 'modal' }} />
                        <Stack.Screen name="forgot-password" options={{ title: 'Forgot password' }} />
                        <Stack.Screen name="checkout" options={{ title: 'Checkout' }} />
                        <Stack.Screen name="pay" options={{ title: 'Payment', gestureEnabled: false }} />
                        <Stack.Screen name="orders/index" options={{ title: 'My orders' }} />
                        <Stack.Screen name="orders/[id]" options={{ title: 'Order' }} />
                        <Stack.Screen name="order-success/[id]" options={{ headerShown: false, gestureEnabled: false }} />
                        <Stack.Screen name="profile" options={{ title: 'Name and password' }} />
                        <Stack.Screen name="addresses" options={{ title: 'Addresses' }} />
                        <Stack.Screen name="points" options={{ title: 'Points' }} />
                        <Stack.Screen name="contact" options={{ title: 'Contact us' }} />
                    </Stack>
                </AddSheetProvider>
            </ShopProvider>
        </SafeAreaProvider>
    );
}
