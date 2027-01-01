import { useShop } from '../context/ShopContext';
import { usePageTitle } from '../context/PageTitle';
import Fabric from '../components/Fabric';
import { Button } from '../components/ui';

const About = () => {
    usePageTitle('About us');
    const { store, categories } = useShop();
    return (
        <div>
            <Fabric weave="indigo" scale={1.5} teeth={22} depth={9} top={false} className="px-4 py-10 md:py-20"><h2 className="display mx-auto max-w-2xl bg-white p-6 text-[2rem] text-indigo-600 md:p-10 md:text-5xl">A clothes shop from Chennai, for the whole family</h2></Fabric>
            <div className="page max-w-3xl space-y-7 pt-8 text-lg">
                <p>{store.name} sells everyday clothes: the shirts you wear to work, the dresses you reach for first, and kids&rsquo; wear that survives the playground.</p>
                <section><h3 className="mb-1 text-xl font-semibold">What to expect</h3><p>Every product page tells you the cloth, the sizes and how to wash it. Prices are the prices, with tax and delivery shown before you order. If something doesn&rsquo;t fit, you have {store.returnDays} days to send it back or swap it.</p></section>
                <section><h3 className="mb-1 text-xl font-semibold">Talk to us</h3><p>We are at {store.address}. Call {store.phone} or write to {store.email}.</p></section>
                <div className="flex flex-wrap gap-3">{categories.slice(0, 4).map((c, i) => <Button key={c} to={`/shop?category=${encodeURIComponent(c)}`} variant={i ? 'secondary' : 'primary'}>Shop {c.toLowerCase()}</Button>)}</div>
            </div>
        </div>
    );
};

export default About;
