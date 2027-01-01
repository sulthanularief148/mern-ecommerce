import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Linking, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShop } from '../context/ShopContext';
import * as svc from '../lib/services';
import { errorMessage } from '../lib/api';
import { Button, T } from '../components/ui';
import { STORE_NAME, WEB_STORE_URL } from '../lib/config';
import { colors } from '../lib/theme';

// The payment page, shown inside the app.
// - Stripe: we open Stripe's own checkout page. When it finishes, Stripe
//   tries to go to <web store>/verify. We catch that, close the page and
//   ask the server whether the payment went through.
// - Razorpay: we show a tiny page that runs Razorpay's checkout script,
//   then send its result to the server to check.
export default function PayScreen() {
    const params = useLocalSearchParams();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { loadCart, loadCatalog, removeCoupon, showToast } = useShop();
    const [status, setStatus] = useState('paying'); // paying | checking | failed
    const [message, setMessage] = useState('');
    const done = useRef(false);

    const finish = useCallback(async (verify) => {
        if (done.current) return;
        done.current = true;
        setStatus('checking');
        try {
            const result = await verify();
            if (result?.paid !== false) {
                await loadCart();
                loadCatalog();
                removeCoupon();
                router.replace(`/order-success/${params.orderId}`);
                return;
            }
            setMessage("The store hasn't received this payment. If money left your account, tap check again in a minute. Your bag is still here.");
        } catch (e) {
            setMessage(errorMessage(e, 'We could not confirm the payment.'));
        }
        setStatus('failed');
    }, [loadCart, loadCatalog, removeCoupon, router, params.orderId]);

    // Lets UPI and bank apps (upi://, intent://, tez:// and so on) open
    // outside the app instead of failing inside the web page.
    const handleUrl = (request) => {
        const url = request.url || '';
        if (params.provider === 'stripe' && url.startsWith(`${WEB_STORE_URL}/verify`)) {
            finish(() => svc.verifyStripe(params.orderId));
            return false;
        }
        if (!/^https?:|^about:|^data:|^blob:/i.test(url)) {
            Linking.openURL(url).catch(() => showToast('No app on this phone can open that payment option', 'error'));
            return false;
        }
        return true;
    };

    // The items were set aside for this payment. Put them back on the shelf.
    const release = () => svc.cancelOrder(params.orderId, 'Payment was not completed').catch(() => {});

    const onRazorpayMessage = (event) => {
        let data;
        try {
            data = JSON.parse(event.nativeEvent.data);
        } catch {
            return;
        }
        if (data.type === 'success') {
            finish(() => svc.verifyRazorpay({
                razorpay_order_id: data.razorpay_order_id,
                razorpay_payment_id: data.razorpay_payment_id,
                razorpay_signature: data.razorpay_signature,
            }));
        } else if (data.type === 'dismissed' || data.type === 'failed') {
            done.current = true;
            release();
            setMessage(data.type === 'failed' ? (data.reason || "The payment didn't go through.") : 'You closed the payment page before paying. Your bag is still here.');
            setStatus('failed');
        }
    };

    const cancel = () => {
        Alert.alert('Leave without paying?', 'Your order is only placed once it is paid. Your bag stays as it is.', [
            { text: 'Stay', style: 'cancel' },
            { text: 'Leave', style: 'destructive', onPress: () => { done.current = true; release(); router.replace('/cart'); } },
        ]);
    };

    if (status === 'checking') return <Wait text="Checking your payment" />;

    if (status === 'failed') {
        return (
            <View style={styles.center}>
                <T w="bold" size={21}>Payment not finished</T>
                <T color={colors.muted} style={{ textAlign: 'center', marginTop: 8 }}>{message}</T>
                {params.provider === 'stripe' && (
                    <Button
                        title="I paid, check again" variant="secondary"
                        onPress={() => { done.current = false; finish(() => svc.verifyStripe(params.orderId)); }}
                        style={{ marginTop: 22, alignSelf: 'stretch' }}
                    />
                )}
                <Button title="Back to your bag" onPress={() => router.replace('/cart')} style={{ marginTop: 12, alignSelf: 'stretch' }} />
            </View>
        );
    }

    const source = params.provider === 'stripe'
        ? { uri: params.url }
        : { html: razorpayPage(params), baseUrl: WEB_STORE_URL };

    return (
        <View style={{ flex: 1, backgroundColor: colors.white }}>
            <WebView
                source={source}
                originWhitelist={['*']}
                onShouldStartLoadWithRequest={handleUrl}
                onMessage={onRazorpayMessage}
                javaScriptEnabled
                domStorageEnabled
                setSupportMultipleWindows={false}
                startInLoadingState
                renderLoading={() => <Wait text="Opening the payment page" />}
            />
            <View style={{ padding: 12, paddingBottom: Math.max(insets.bottom, 12) }}>
                <Button title="Cancel payment" variant="quiet" onPress={cancel} />
            </View>
        </View>
    );
}

const Wait = ({ text }) => <View style={[styles.center, StyleSheet.absoluteFill]}><ActivityIndicator size="large" color={colors.indigo} /><T color={colors.muted} style={{ marginTop: 14 }}>{text}</T></View>;

// A minimal HTML page that opens Razorpay Checkout and reports back to the app.
function razorpayPage(p) {
    const options = {
        key: p.key,
        amount: Number(p.amount),
        currency: p.currency || 'INR',
        name: STORE_NAME,
        description: 'Your order',
        order_id: p.razorpayOrderId,
        prefill: { name: p.name || '', email: p.email || '', contact: p.phone || '' },
        theme: { color: '#262C7C' },
    };
    return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1">
<script src="https://checkout.razorpay.com/v1/checkout.js"></script></head>
<body style="font-family:sans-serif;background:#fff;display:flex;align-items:center;justify-content:center;height:100vh;margin:0">
<p>Opening the payment page</p>
<script>
  function send(m){ window.ReactNativeWebView.postMessage(JSON.stringify(m)); }
  var options = ${JSON.stringify(options)};
  options.handler = function (r) { send({ type: 'success', razorpay_order_id: r.razorpay_order_id, razorpay_payment_id: r.razorpay_payment_id, razorpay_signature: r.razorpay_signature }); };
  options.modal = { ondismiss: function () { send({ type: 'dismissed' }); } };
  var rzp = new Razorpay(options);
  rzp.on('payment.failed', function (r) { send({ type: 'failed', reason: r && r.error && r.error.description }); });
  rzp.open();
</script></body></html>`;
}

const styles = StyleSheet.create({
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: colors.white },
});
