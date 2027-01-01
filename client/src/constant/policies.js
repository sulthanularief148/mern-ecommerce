// The store's policies. `s` holds the live figures (fees, days, email), so
// these pages always match what checkout really charges.
export const policiesFor = (s) => ({
    'shipping-policy': {
        title: 'Shipping',
        sections: [
            ['Packing your order', 'We pack orders within 1 to 2 working days. Your order page shows where it is at every step.'],
            ['How long it takes', [`Standard delivery: ${s.standard}, free on orders over ${s.freeOver}. Arrives in 4 to 6 working days.`, `Express delivery: ${s.express}. Arrives in 1 to 2 working days.`]],
            ['Where we deliver', 'All over India. Remote PIN codes can take a little longer, and the courier will call you if there is a delay.'],
            ['Tracking', 'Open My orders to see if your order is placed, packed, shipped, out for delivery or delivered. When the courier gives us a tracking number, you will find it there too.'],
            ['Delays', 'Weather, courier problems and festival rush can slow things down. Your order page will stay up to date.'],
            ['Questions', `Write to ${s.email} or use the contact page and we will find your order for you.`],
        ],
    },
    'return-policy': {
        title: 'Returns and refunds',
        sections: [
            ['How long you have', `You can return an item within ${s.days} days of delivery. It must be unused and unwashed, with its tags and packaging.`],
            ['How to return something', 'Go to My orders, open the order and choose Return or exchange. We check the request, then arrange a pickup where we can, or tell you where to drop it off.'],
            ['What can\'t be returned', ['Innerwear', 'Items marked Final sale', 'Anything worn, altered or washed'], 'If one of these arrived damaged, you can still return it.'],
            ['Getting your money back', 'Once we have the item and checked it, refunds go back to the way you paid within 5 to 7 working days. For cash on delivery orders we pay by bank transfer or store credit, as you prefer.'],
            ['Exchanges', 'Need another size or colour? Choose Exchange when you send the request. We send the new one when the first is back with us, if it is in stock.'],
            ['Damaged or wrong item', `Tell us within 48 hours of delivery at ${s.email}, with photos of the item and the packaging. We will replace it or refund you in full.`],
        ],
    },
    'cancellation-policy': {
        title: 'Cancellation',
        sections: [
            ['Before it ships', 'You can cancel a cash on delivery order for free until it ships. Open the order in My orders and choose Cancel order.'],
            ['If you already paid', `Contact us with your order number at ${s.email} before it ships. We cancel it for you and send the money back to the way you paid within 5 to 7 working days.`],
            ['After it ships', 'A shipped order can no longer be cancelled. You can refuse the delivery, or ask for a return when it arrives.'],
            ['If we cancel', 'Sometimes we have to cancel an order, for example if an item turns out to be out of stock or the address can\'t be reached. We let you know and refund anything you paid.'],
        ],
    },
    'privacy-policy': {
        title: 'Privacy',
        sections: [
            ['What we keep', ['Your name, email and password. The password is stored scrambled, so nobody can read it.', 'Your delivery addresses, phone number and orders.', 'Your bag, saved items, reviews and questions.', 'Your email, if you sign up for news.']],
            ['What we never see', 'Your card number, CVV and bank details. Online payments go straight to Stripe or Razorpay.'],
            ['What we use it for', ['To deliver your orders and keep you updated', 'To answer your questions', 'To show you your own orders and saved items', 'To improve the store']],
            ['Who else gets it', 'The courier gets your address and phone number, and the payment company gets the amount. We never sell your details.'],
            ['Your choices', `You can change your name and addresses in your account. To get a copy of your details or have them deleted, write to ${s.email}. We answer within 30 days.`],
            ['Keeping it safe', 'Everything sent between you and the store is encrypted, and sign-ins expire on their own.'],
            ['Changes', 'If this policy changes in a way that matters, we will say so here.'],
        ],
    },
    terms: {
        title: 'Terms',
        sections: [
            ['Using the store', 'By making an account or placing an order you agree to these terms. If you don\'t agree, please don\'t use the store.'],
            ['Your account', `Keep your password to yourself. If you think someone else used your account, write to ${s.email} right away.`],
            ['Prices and orders', 'Prices are in Indian rupees. Tax and delivery are shown before you order. We may refuse or cancel an order, for example if a price was clearly wrong or we suspect fraud. Anything you paid is then refunded in full.'],
            ['Product details', 'We describe cloth, fit and colour as well as we can. Colours can look a little different on your screen, and size chart measurements are approximate.'],
            ['Our name and pictures', 'The Webfarm\'s Wear name, logo, photos and design belong to us or are used with permission. Please don\'t copy them without asking.'],
            ['What we are responsible for', 'As far as the law allows, we are not responsible for indirect losses from using this store or its products.'],
            ['Law', 'Indian law applies. Disputes are decided by the courts in Chennai, Tamil Nadu.'],
            ['Changes', 'We may update these terms. If you keep using the store after that, the new terms apply.'],
        ],
    },
    'cookie-policy': {
        title: 'Cookies',
        sections: [
            ['What a cookie is', 'A small note a website leaves in your browser, so it remembers you next time.'],
            ['The one we use', 'One cookie keeps you signed in. It holds no password, other websites can\'t read it, and it is only sent to our own server.'],
            ['What stays in your browser', 'Your bag before you sign in, products you looked at, your recent searches and a copy of the product list, so the store opens faster. This stays on your device.'],
            ['Turning it off', 'You can clear or block cookies in your browser. You will then have to sign in on each visit. Everything else keeps working.'],
        ],
    },
});
