import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../../context/ShopContext';
import * as svc from '../../lib/services';
import { errorMessage } from '../../lib/api';
import { deliveryMethodsFor, discountPercent, estimatedDeliveryDate, FREE_SHIPPING_THRESHOLD, money, shortDate } from '../../lib/checkout';
import { WEB_STORE_URL } from '../../lib/config';
import { openPage } from '../../lib/openLink';
import { fullPhoto } from '../../lib/productImage';
import { colors, radius } from '../../lib/theme';
import { SizePicker } from '../../components/AddSheet';
import { ProductRail } from '../../components/ProductGrid';
import { BottomBar, Button, EmptyState, ErrorState, Heading, Input, LinkText, Price, Quantity, Sheet, Skeleton, SlowNote, Stars, T } from '../../components/ui';

// Product page: photos, size, quantity, add to bag, details, reviews,
// questions and similar products.
export default function ProductScreen() {
    const { id } = useLocalSearchParams();
    return <Product key={id} id={id} />;
}

function Product({ id }) {
    const router = useRouter();
    const { width } = useWindowDimensions();
    const { user, products, settings, returnDays, addToCart, isWishlisted, toggleWishlist, showToast } = useShop();

    const [fetched, setFetched] = useState(null);
    const [failed, setFailed] = useState('');
    const [photo, setPhoto] = useState(0);
    const [size, setSize] = useState('');
    const [missing, setMissing] = useState(false);
    const [quantity, setQuantity] = useState(1);
    const [busy, setBusy] = useState('');
    const [chart, setChart] = useState(false);
    const [together, setTogether] = useState([]);
    const page = useRef(null);

    // The list may be a few minutes old, so ask for the current price and stock.
    const load = () => svc.fetchProduct(id).then((p) => { setFetched(p); setFailed(''); }).catch((e) => setFailed(e.response?.status === 404 ? 'gone' : 'network'));
    useEffect(() => {
        let alive = true;
        svc.fetchProduct(id).then((p) => { if (alive) setFetched(p); }).catch((e) => { if (alive) setFailed(e.response?.status === 404 ? 'gone' : 'network'); });
        svc.fetchFrequentlyBoughtTogether(id).then((list) => { if (alive) setTogether(list || []); }).catch(() => {});
        return () => { alive = false; };
    }, [id]);

    const product = fetched || products.find((p) => p.id === id);
    const photoHeight = Math.min(width * 1.2, 640);

    if (failed === 'gone') return <EmptyState icon="shirt-outline" title="This one is no longer sold" message="There is more to look at in the shop." actionTitle="See all clothes" onAction={() => router.replace('/shop')} />;
    if (!product && failed) return <ErrorState message="Check your internet and try again." onRetry={load} />;
    if (!product) return <View style={{ flex: 1, backgroundColor: colors.white }}><Skeleton style={{ height: photoHeight }} /><View style={{ padding: 16, gap: 12 }}><Skeleton style={{ height: 24, width: '80%' }} /><Skeleton style={{ height: 24, width: '35%' }} /></View><SlowNote /></View>;

    const images = product.images?.length ? product.images : [null];
    const chosen = size || (product.sizes?.length === 1 ? product.sizes[0] : '');
    const saved = isWishlisted(product.id);
    const soldOut = product.stock === 0;
    const off = discountPercent(product);
    const freeOver = settings?.freeShippingThreshold ?? FREE_SHIPPING_THRESHOLD;
    const related = products.filter((p) => p.id !== product.id && p.category === product.category && p.stock !== 0)
        .sort((a, b) => Number(b.subCategory === product.subCategory) - Number(a.subCategory === product.subCategory)).slice(0, 8);
    const details = [
        ['Fabric', product.fabric], ['Made of', product.fabricComposition], ['Weight', product.gsm ? `${product.gsm} GSM` : ''], ['Pattern', product.pattern],
        ['Colour', product.color], ['Good for', product.occasion], ['Measurements', product.dimensions], ['Item code', product.sku],
    ].filter(([, v]) => v);

    const add = async (then) => {
        if (!chosen) { setMissing(true); page.current?.scrollTo({ y: photoHeight, animated: true }); return; }
        setBusy(then);
        const added = await addToCart(product, chosen, quantity);
        setBusy('');
        if (!added) return;
        if (then === 'buy') router.push(user ? '/checkout' : '/cart');
        else showToast('Added to your bag. Tap to open it', 'success', '/cart');
    };

    return (
        <View style={{ flex: 1, backgroundColor: colors.white }}>
            <Stack.Screen
                options={{
                    headerRight: () => (
                        <View style={{ flexDirection: 'row', gap: 18, paddingHorizontal: 4 }}>
                            <Pressable onPress={() => Share.share({ message: `${product.name}\n${WEB_STORE_URL}/product/${product.id}` }).catch(() => {})} hitSlop={10} accessibilityLabel="Share"><Ionicons name="share-social-outline" size={23} color={colors.ink} /></Pressable>
                            <Pressable onPress={() => toggleWishlist(product)} hitSlop={10} accessibilityLabel={saved ? 'Remove from saved' : 'Save'}><Ionicons name={saved ? 'heart' : 'heart-outline'} size={24} color={saved ? colors.madder : colors.ink} /></Pressable>
                        </View>
                    ),
                }}
            />
            <ScrollView ref={page} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 32 }}>
                <View>
                    <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={(e) => setPhoto(Math.round(e.nativeEvent.contentOffset.x / width))}>
                        {images.map((uri, i) => <Image key={uri || i} source={fullPhoto(uri)} style={{ width, height: photoHeight, backgroundColor: colors.cloth }} contentFit="cover" transition={150} />)}
                    </ScrollView>
                    {images.length > 1 && <View style={styles.dots}>{images.map((uri, i) => <View key={uri || i} style={[styles.dot, i === photo && { width: 22, opacity: 1 }]} />)}</View>}
                </View>

                <View style={{ padding: 16 }}>
                    <T w="semi" size={22}>{product.name}</T>
                    {product.reviewCount > 0 && <View style={styles.row}><Stars rating={product.averageRating} size={16} /><T size={15} color={colors.muted}>{product.averageRating}, {product.reviewCount} {product.reviewCount === 1 ? 'review' : 'reviews'}</T></View>}
                    <View style={[styles.row, { marginTop: 6, alignItems: 'baseline' }]}><Price product={product} size={24} />{off > 0 && <T w="semi" color={colors.madderDark}>{off}% off</T>}</View>
                    {soldOut ? <T w="semi" color={colors.madderDark}>Sold out. Save it and check back later.</T>
                        : product.stock <= 5 ? <T w="semi" color={colors.madderDark}>Only {product.stock} left</T>
                            : <T w="medium" color={colors.leaf}>In stock</T>}

                    <View style={[styles.between, { marginTop: 22, marginBottom: 10 }]}>
                        <T w="semi">Size</T>
                        {product.sizeChart?.length > 0 && <LinkText title="Size chart" onPress={() => setChart(true)} />}
                    </View>
                    <SizePicker sizes={product.sizes} value={chosen} missing={missing} onChange={(s) => { setSize(s); setMissing(false); }} />
                    {!soldOut && <View style={[styles.row, { marginTop: 18, gap: 16 }]}><T w="semi">Quantity</T><Quantity value={quantity} onChange={setQuantity} max={product.stock ?? 99} /></View>}

                    <View style={styles.promise}>
                        <Perk icon="car-outline" title={`Get it by ${estimatedDeliveryDate('STANDARD').split(' to ')[1]}`} note={product.price >= freeOver ? 'Free delivery' : `${money(deliveryMethodsFor(settings).STANDARD.fee)} delivery, free over ${money(freeOver)}`} />
                        {settings?.paymentMethods?.cod !== false && <Perk icon="cash-outline" title="Cash on delivery" />}
                        <Perk icon="refresh-outline" title={`Return or exchange within ${returnDays} days`} />
                    </View>

                    <Fold title="About this item" start><T>{product.description}</T></Fold>
                    {details.length > 0 && <Fold title="Fabric and details">{details.map(([k, v]) => <View key={k} style={{ flexDirection: 'row', paddingVertical: 4 }}><T color={colors.muted} style={{ width: 120 }}>{k}</T><T style={{ flex: 1 }}>{String(v)}</T></View>)}</Fold>}
                    {!!product.careInstructions && <Fold title="How to wash it"><T>{product.careInstructions}</T></Fold>}
                    <Fold title="Returns and exchange"><T>{`If it doesn’t fit or isn’t right, ask for a return or another size from your order within ${returnDays} days. Keep the tags on and don’t wash it.`}</T><LinkText title="Read the full policy" onPress={() => openPage('/return-policy')} style={{ marginTop: 8 }} /></Fold>

                    <Reviews productId={product.id} />
                    <Questions productId={product.id} />
                </View>
                {together.length > 0 && <View style={{ marginTop: 20 }}><Heading title="Often bought together" style={{ paddingHorizontal: 16 }} /><ProductRail products={together} /></View>}
                {related.length > 1 && <View style={{ marginTop: 36 }}><Heading title="More like this" style={{ paddingHorizontal: 16 }} /><ProductRail products={related} /></View>}
            </ScrollView>
            <BottomBar>
                {soldOut ? <Button title="Sold out" disabled style={{ flex: 1 }} /> : (
                    <>
                        <Button title="Add to bag" variant="secondary" onPress={() => add('bag')} loading={busy === 'bag'} style={{ flex: 1 }} />
                        <Button title="Buy now" onPress={() => add('buy')} loading={busy === 'buy'} style={{ flex: 1 }} />
                    </>
                )}
            </BottomBar>
            <Sheet open={chart} onClose={() => setChart(false)} title="Size chart">{product.sizeChart?.length > 0 && <SizeChart rows={product.sizeChart} />}</Sheet>
        </View>
    );
}

const Perk = ({ icon, title, note }) => <View style={{ flexDirection: 'row', gap: 12 }}><Ionicons name={icon} size={23} color={colors.indigo} /><View style={{ flex: 1 }}><T>{title}</T>{!!note && <T size={15} color={colors.muted}>{note}</T>}</View></View>;

function Fold({ title, start = false, children }) {
    const [open, setOpen] = useState(start);
    return (
        <View style={{ borderBottomWidth: 1, borderBottomColor: colors.line }}>
            <Pressable onPress={() => setOpen(!open)} accessibilityRole="button" accessibilityState={{ expanded: open }} style={[styles.between, { minHeight: 56 }]}><T w="semi">{title}</T><Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} /></Pressable>
            {open && <View style={{ paddingBottom: 18 }}>{children}</View>}
        </View>
    );
}

function SizeChart({ rows }) {
    const columns = Object.keys(rows[0]);
    const line = (cells, head, key) => <View key={key} style={{ flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.line, paddingVertical: 11 }}>{cells.map((c, i) => <T key={i} w={head ? 'semi' : 'regular'} style={{ flex: 1 }}>{c}</T>)}</View>;
    return <View>{line(columns.map((c) => c[0].toUpperCase() + c.slice(1)), true, 'head')}{rows.map((row, i) => line(columns.map((c) => row[c]), false, i))}<T size={14} color={colors.muted} style={{ marginTop: 12 }}>Measurements can differ by about an inch.</T></View>;
}

// Sends a review or a question, then tells the person how it went.
function useSend() {
    const { showToast } = useShop();
    const [busy, setBusy] = useState(false);
    const send = async (action, done, failed) => {
        setBusy(true);
        try {
            await action();
            showToast(done, 'success');
            return true;
        } catch (e) {
            showToast(errorMessage(e, failed), 'error');
            return false;
        } finally {
            setBusy(false);
        }
    };
    return [send, busy];
}

function Reviews({ productId }) {
    const router = useRouter();
    const { user } = useShop();
    const [data, setData] = useState(null);
    const [open, setOpen] = useState(false);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [send, busy] = useSend();
    const load = () => svc.fetchReviews(productId).then(setData).catch(() => {});
    useEffect(() => { svc.fetchReviews(productId).then(setData).catch(() => {}); }, [productId]);

    const submit = async () => {
        const ok = await send(() => svc.submitReview(productId, { rating, comment: comment.trim() || undefined }), 'Thank you for your review', "Your review didn't send. Please try again.");
        setOpen(false);
        if (ok) { setRating(0); setComment(''); load(); }
    };

    return (
        <View style={{ marginTop: 34 }}>
            <Heading title="Reviews" action={user ? 'Write a review' : 'Sign in to review'} onAction={() => (user ? setOpen(true) : router.push('/login'))} />
            {!data?.reviews.length ? <T color={colors.muted}>No reviews yet. If you bought this, be the first to tell others about it.</T> : data.reviews.slice(0, 5).map((r) => (
                <View key={r.id} style={styles.entry}>
                    <View style={styles.between}><T w="semi">{r.authorName}</T><T size={14} color={colors.muted}>{shortDate(r.createdAt)}</T></View>
                    <Stars rating={r.rating} />
                    {!!r.comment && <T style={{ marginTop: 4 }}>{r.comment}</T>}
                </View>
            ))}
            <Sheet open={open} onClose={() => setOpen(false)} title="Write a review" footer={<Button title="Post review" onPress={submit} loading={busy} disabled={!rating} />}>
                <Stars rating={rating} size={34} onPick={setRating} />
                <Input label="Tell others about it (optional)" value={comment} onChangeText={setComment} multiline maxLength={1000} style={{ marginTop: 18 }} hint="Only people who bought this can review it" />
            </Sheet>
        </View>
    );
}

function Questions({ productId }) {
    const router = useRouter();
    const { user } = useShop();
    const [list, setList] = useState([]);
    const [open, setOpen] = useState(false);
    const [text, setText] = useState('');
    const [send, busy] = useSend();
    useEffect(() => { svc.fetchQuestions(productId).then(setList).catch(() => {}); }, [productId]);

    const ask = async () => {
        const ok = await send(() => svc.askQuestion(productId, text.trim()), 'Question sent. The answer will show up here', "Your question didn't send. Please try again.");
        setOpen(false);
        if (ok) setText('');
    };

    return (
        <View style={{ marginTop: 30 }}>
            <Heading title="Questions" action={user ? 'Ask a question' : 'Sign in to ask'} onAction={() => (user ? setOpen(true) : router.push('/login'))} />
            {!list.length ? <T color={colors.muted}>Want to know something about this? Ask us.</T> : list.slice(0, 5).map((q) => <View key={q.id} style={styles.entry}><T w="semi">{q.question}</T>{!!q.answer && <T>{q.answer}</T>}</View>)}
            <Sheet open={open} onClose={() => setOpen(false)} title="Ask a question" footer={<Button title="Send question" onPress={ask} loading={busy} disabled={text.trim().length < 5} />}>
                <Input label="Your question" value={text} onChangeText={setText} multiline maxLength={500} placeholder="Does the colour run in the wash?" />
            </Sheet>
        </View>
    );
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
    between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
    dots: { position: 'absolute', bottom: 14, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 6 },
    dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.indigo, opacity: 0.35 },
    promise: { backgroundColor: colors.cloth, borderRadius: radius.photo, padding: 16, gap: 12, marginTop: 24, marginBottom: 6 },
    entry: { paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: colors.line, gap: 3 },
});
