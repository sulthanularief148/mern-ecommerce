import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { usePageTitle } from '../context/PageTitle';
import { deliveryMethodsFor, FREE_SHIPPING_THRESHOLD, money } from '../constant/checkout';
import Icon from '../components/Icon';
import { Button } from '../components/ui';

const FAQ = () => {
    usePageTitle('Help and FAQ');
    const { settings, store } = useShop();
    const methods = deliveryMethodsFor(settings);
    const pay = settings?.paymentMethods || { cod: true };
    const ways = [pay.cod && 'cash on delivery', pay.razorpay && 'UPI, cards and net banking through Razorpay', pay.stripe && 'cards through Stripe'].filter(Boolean);
    const groups = [
        ['Delivery', [
            ['How long does delivery take?', `Standard delivery takes 4 to 6 working days and costs ${money(methods.STANDARD.fee)}. It is free on orders over ${money(settings?.freeShippingThreshold ?? FREE_SHIPPING_THRESHOLD)}. Express takes 1 to 2 working days and costs ${money(methods.EXPRESS.fee)}.`],
            ['Do you deliver all over India?', 'Yes. Remote PIN codes can take a little longer.'],
            ['Where is my order?', 'Open My orders in your account. Each order shows where it is now.'],
        ]],
        ['Orders', [
            ['Can I cancel my order?', 'Yes, until it ships. Open the order and choose Cancel order. If you already paid online, contact us and we will cancel it and refund you.'],
            ['Can I change my order?', 'Contact us quickly. We can often change it before it is packed.'],
            ['I can\'t find my order', `Check that you are signed in with the same email. If it still isn't there, write to ${store.email}.`],
        ]],
        ['Returns and sizes', [
            ['How long do I have to return something?', `${store.returnDays} days from delivery, as long as it is unworn, unwashed and has its tags.`],
            ['How do I return or exchange?', 'Open the order in My orders and choose Return or exchange.'],
            ['When do I get my money back?', 'Within 5 to 7 working days after we receive and check the item.'],
            ['How do I pick the right size?', 'Look for Size chart next to the sizes on the product page. If you are not sure, ask a question there.'],
        ]],
        ['Payment', [
            ['How can I pay?', ways.length ? `You can pay by ${ways.join(', ')}.` : `Please call ${store.phone}.`],
            ['Is it safe to pay online?', 'Yes. Your card details go straight to the payment company. We never see them.'],
        ]],
    ];
    return (
        <div className="page max-w-3xl pt-3 md:pt-10">
            <h2 className="display mb-6 hidden text-4xl md:block">Help and FAQ</h2>
            {groups.map(([title, items]) => (
                <section key={title} className="mb-8">
                    <h3 className="mb-1 text-xl font-semibold">{title}</h3>
                    {items.map(([q, a]) => (
                        <details key={q} className="group border-b border-line">
                            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-2 font-medium [&::-webkit-details-marker]:hidden">{q}<Icon name="down" className="h-4 w-4 text-muted transition-transform group-open:rotate-180" /></summary>
                            <p className="pb-4">{a}</p>
                        </details>
                    ))}
                </section>
            ))}
            <div className="rounded-swatch bg-indigo-50 p-6"><p className="text-lg font-semibold">Still need help?</p><p className="mt-1">Call {store.phone} or <Link to="/contact" className="font-semibold text-indigo-600 underline">send a message</Link>.</p><Button to="/orders" className="mt-4">See my orders</Button></div>
        </div>
    );
};

export default FAQ;
