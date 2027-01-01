import { useCallback, useRef, useState } from 'react';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useShop } from '../context/ShopContext';
import * as svc from '../lib/services';
import { errorMessage } from '../lib/api';
import { Button, Loading } from '../components/ui';
import { RAZORPAY_KEY, STORE_NAME, WEB_STORE_URL } from '../lib/config';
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
    const { loadCart, removeCoupon, showToast } = useShop();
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
                removeCoupon();
                router.replace(`/order-success/${params.orderId}`);
                return;
            }
            setMessage("The store hasn't received this payment. If money left your account, tap check again in a minute. Your cart is still saved.");
        } catch (e) {
            setMessage(errorMessage(e, 'We could not confirm the payment.'));
        }
        setStatus('failed');
    }, [loadCart, removeCoupon, router, params.orderId]);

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
            setMessage(data.type === 'failed' ? (data.reason || 'The payment failed.') : 'You closed the payment window before paying.');
            setStatus('failed');
        }
    };

    const cancel = () => {
        Alert.alert('Leave payment?', 'Your order will not be placed until you pay.', [
            { text: 'Stay', style: 'cancel' },
            { text: 'Leave', style: 'destructive', onPress: () => router.replace('/cart') },
        ]);
    };

    if (status === 'checking') return <Loading text="Confirming your payment…" />;

    if (status === 'failed') {
        return (
            <View style={styles.center}>
                <Text style={styles.title}>Payment not completed</Text>
                <Text style={styles.body}>{message}</Text>
                {params.provider === 'stripe' && (
                    <Button
                        title="I paid, check again"
                        variant="outline"
                        onPress={() => { done.current = false; finish(() => svc.verifyStripe(params.orderId)); }}
                        style={{ marginTop: 20, alignSelf: 'stretch' }}
                    />
                )}
                <Button title="Back to cart" onPress={() => router.replace('/cart')} style={{ marginTop: 12, alignSelf: 'stretch' }} />
            </View>
        );
    }

    const source = params.provider === 'stripe'
        ? { uri: params.url }
        : { html: razorpayPage(params), baseUrl: WEB_STORE_URL };

    return (
        <View style={{ flex: 1 }}>
            <WebView
                source={source}
                originWhitelist={['*']}
                onShouldStartLoadWithRequest={handleUrl}
                onMessage={onRazorpayMessage}
                javaScriptEnabled
                domStorageEnabled
                setSupportMultipleWindows={false}
                startInLoadingState
                renderLoading={() => <Loading text="Opening secure payment…" />}
            />
            <View style={styles.footer}>
                <Button title="Cancel payment" variant="outline" onPress={cancel} />
            </View>
        </View>
    );
}

// A minimal HTML page that opens Razorpay Checkout and reports back to the app.
function razorpayPage(p) {
    const options = {
        key: RAZORPAY_KEY,
        amount: Number(p.amount),
        currency: p.currency || 'INR',
        name: STORE_NAME,
        description: 'Order payment',
        order_id: p.razorpayOrderId,
        prefill: { name: p.name || '', email: p.email || '', contact: p.phone || '' },
        theme: { color: '#C9A24B' },
    };
    return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1">
<script src="https://checkout.razorpay.com/v1/checkout.js"></script></head>
<body style="font-family:sans-serif;background:#FAF9F6;display:flex;align-items:center;justify-content:center;height:100vh;margin:0">
<p>Opening Razorpay…</p>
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
    center: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.paper },
    title: { fontSize: 20, fontWeight: '700', color: colors.ink },
    body: { fontSize: 14, color: colors.muted, marginTop: 8, textAlign: 'center' },
    footer: { padding: 12, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border },
});
