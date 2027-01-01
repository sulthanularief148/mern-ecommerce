const SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';
let loading = null;

function loadScript() {
    if (window.Razorpay) return Promise.resolve();
    if (!loading) {
        loading = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = SCRIPT;
            script.onload = resolve;
            script.onerror = () => { loading = null; script.remove(); reject(new Error("The payment window didn't open. Check your internet and try again.")); };
            document.head.appendChild(script);
        });
    }
    return loading;
}

// Opens Razorpay's own payment window. Resolves with its signed receipt, or
// null if the customer closed the window without paying.
export async function payWithRazorpay({ key, order, user, name }) {
    await loadScript();
    return new Promise((resolve) => {
        const options = {
            key, name, amount: order.amount, currency: order.currency, order_id: order.id, description: 'Your order',
            prefill: { name: user?.name, email: user?.email },
            theme: { color: '#262C7C' },
            handler: resolve,
            modal: { ondismiss: () => resolve(null) },
        };
        new window.Razorpay(options).open();
    });
}
