import { useLocation } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { usePageTitle } from '../context/PageTitle';
import { deliveryMethodsFor, FREE_SHIPPING_THRESHOLD, money } from '../constant/checkout';
import { policiesFor } from '../constant/policies';

const Policy = () => {
    const { pathname } = useLocation();
    const { settings, store } = useShop();
    const methods = deliveryMethodsFor(settings);
    const policy = policiesFor({
        standard: money(methods.STANDARD.fee), express: money(methods.EXPRESS.fee), freeOver: money(settings?.freeShippingThreshold ?? FREE_SHIPPING_THRESHOLD),
        days: store.returnDays, email: store.email,
    })[pathname.slice(1)];
    usePageTitle(policy.title);
    return (
        <article className="page max-w-3xl pt-5 md:pt-12">
            <h2 className="display mb-8 hidden text-4xl md:block">{policy.title}</h2>
            <div className="space-y-7">
                {policy.sections.map(([heading, ...parts]) => (
                    <section key={heading}>
                        <h3 className="mb-1.5 text-lg font-semibold">{heading}</h3>
                        {parts.map((part, i) => (Array.isArray(part)
                            ? <ul key={i} className="list-disc space-y-1 pl-5 marker:text-madder-500">{part.map((item) => <li key={item}>{item}</li>)}</ul>
                            : <p key={i} className="mt-1">{part}</p>))}
                    </section>
                ))}
            </div>
        </article>
    );
};

export default Policy;
