import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../../context/ShopContext';
import * as svc from '../../lib/services';
import { errorMessage } from '../../lib/api';
import { Button, Card, EmptyState, Input, Loading, SectionTitle, Stars } from '../../components/ui';
import ProductGrid from '../../components/ProductGrid';
import { money } from '../../lib/checkout';
import { colors, radius } from '../../lib/theme';

// Product page: photos, sizes, add to cart, details, reviews, questions,
// "frequently bought together" and related products.
export default function ProductScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { width } = useWindowDimensions();
    const { products, user, addToCart, isWishlisted, toggleWishlist, showToast } = useShop();

    const [product, setProduct] = useState(null);
    const [error, setError] = useState('');
    const [imageIndex, setImageIndex] = useState(0);
    const [size, setSize] = useState('');
    const [adding, setAdding] = useState(false);
    const [reviews, setReviews] = useState({ reviews: [], averageRating: 0, reviewCount: 0 });
    const [questions, setQuestions] = useState([]);
    const [together, setTogether] = useState([]);
    const [tab, setTab] = useState('details');

    useEffect(() => {
        let alive = true;
        setProduct(null);
        setError('');
        setSize('');
        setImageIndex(0);
        svc.fetchProduct(id)
            .then((p) => alive && setProduct(p))
            .catch((e) => alive && setError(errorMessage(e, 'This product could not be loaded.')));
        svc.fetchReviews(id).then((r) => alive && setReviews(r)).catch(() => {});
        svc.fetchQuestions(id).then((q) => alive && setQuestions(q)).catch(() => {});
        svc.fetchFrequentlyBoughtTogether(id).then((p) => alive && setTogether(p || [])).catch(() => {});
        return () => { alive = false; };
    }, [id]);

    if (error) return <EmptyState icon="alert-circle-outline" title="Product not found" message={error} actionTitle="Back to shop" onAction={() => router.replace('/shop')} />;
    if (!product) return <Loading />;

    const images = Array.isArray(product.images) ? product.images : [];
    const sizes = Array.isArray(product.sizes) ? product.sizes : [];
    const saved = isWishlisted(product.id);
    const outOfStock = product.stock !== undefined && product.stock <= 0;
    const hasSale = product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price);
    const related = products.filter((p) => p.id !== product.id && p.category === product.category && p.subCategory === product.subCategory).slice(0, 4);

    const onAdd = async () => {
        if (!size) {
            showToast('Please pick a size first', 'error');
            return;
        }
        if (!user) {
            router.push('/login');
            return;
        }
        setAdding(true);
        await addToCart(product.id, size);
        setAdding(false);
    };

    const onHeart = async () => {
        const ok = await toggleWishlist(product.id);
        if (!ok) router.push('/login');
    };

    const details = [
        ['Fabric', product.fabric],
        ['Composition', product.fabricComposition],
        ['Pattern', product.pattern],
        ['Colour', product.color],
        ['Occasion', product.occasion],
        ['Collection', product.collectionName],
        ['GSM', product.gsm],
        ['Dimensions', product.dimensions],
        ['SKU', product.sku],
    ].filter(([, v]) => v);

    return (
        <>
            <Stack.Screen
                options={{
                    title: '',
                    headerRight: () => (
                        <Pressable onPress={onHeart} hitSlop={10}>
                            <Ionicons name={saved ? 'heart' : 'heart-outline'} size={24} color={saved ? colors.danger : colors.ink} />
                        </Pressable>
                    ),
                }}
            />
            <ScrollView style={{ backgroundColor: colors.paper }} keyboardShouldPersistTaps="handled">
                <ScrollView
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    onMomentumScrollEnd={(e) => setImageIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
                >
                    {(images.length ? images : [null]).map((uri, i) => (
                        <Image key={i} source={uri} style={{ width, height: width * 1.2, backgroundColor: colors.faint }} contentFit="cover" transition={150} />
                    ))}
                </ScrollView>
                {images.length > 1 && (
                    <View style={styles.dots}>
                        {images.map((_, i) => <View key={i} style={[styles.dot, i === imageIndex && styles.dotOn]} />)}
                    </View>
                )}

                <View style={{ padding: 16 }}>
                    <Text style={styles.category}>{[product.category, product.subCategory].filter(Boolean).join(' · ')}</Text>
                    <Text style={styles.name}>{product.name}</Text>
                    {reviews.reviewCount > 0 && (
                        <View style={styles.ratingRow}>
                            <Stars rating={reviews.averageRating} />
                            <Text style={styles.muted}> {reviews.averageRating} ({reviews.reviewCount} reviews)</Text>
                        </View>
                    )}
                    <View style={styles.priceRow}>
                        <Text style={styles.price}>{money(product.price)}</Text>
                        {hasSale && <Text style={styles.compare}>{money(product.compareAtPrice)}</Text>}
                        {hasSale && (
                            <Text style={styles.save}>
                                {Math.round((1 - Number(product.price) / Number(product.compareAtPrice)) * 100)}% off
                            </Text>
                        )}
                    </View>

                    <Text style={styles.label}>Select size</Text>
                    <View style={styles.sizes}>
                        {sizes.map((s) => (
                            <Pressable key={s} onPress={() => setSize(s)} style={[styles.size, size === s && styles.sizeOn]}>
                                <Text style={[styles.sizeText, size === s && { color: '#fff' }]}>{s}</Text>
                            </Pressable>
                        ))}
                    </View>

                    {outOfStock ? (
                        <Button title="Out of stock" disabled style={{ marginTop: 16 }} />
                    ) : (
                        <Button title="Add to cart" icon="bag-add-outline" onPress={onAdd} loading={adding} style={{ marginTop: 16 }} />
                    )}
                    {product.stock > 0 && product.stock <= 5 && <Text style={styles.lowStock}>Only {product.stock} left</Text>}

                    <View style={styles.perks}>
                        <Text style={styles.perk}>100% original product</Text>
                        <Text style={styles.perk}>Cash on delivery available</Text>
                        <Text style={styles.perk}>Easy return and exchange</Text>
                    </View>

                    <View style={styles.tabs}>
                        {[['details', 'Details'], ['reviews', `Reviews (${reviews.reviewCount})`], ['questions', `Q&A (${questions.length})`]].map(([k, label]) => (
                            <Pressable key={k} onPress={() => setTab(k)} style={[styles.tab, tab === k && styles.tabOn]}>
                                <Text style={[styles.tabText, tab === k && { color: colors.ink, fontWeight: '700' }]}>{label}</Text>
                            </Pressable>
                        ))}
                    </View>

                    {tab === 'details' && (
                        <View>
                            <Text style={styles.body}>{product.description}</Text>
                            {details.map(([k, v]) => (
                                <View key={k} style={styles.detailRow}>
                                    <Text style={styles.detailKey}>{k}</Text>
                                    <Text style={styles.detailValue}>{String(v)}</Text>
                                </View>
                            ))}
                            {!!product.careInstructions && (
                                <>
                                    <Text style={[styles.label, { marginTop: 12 }]}>Care</Text>
                                    <Text style={styles.body}>{product.careInstructions}</Text>
                                </>
                            )}
                        </View>
                    )}
                    {tab === 'reviews' && <Reviews productId={product.id} data={reviews} onSubmitted={() => svc.fetchReviews(product.id).then(setReviews)} />}
                    {tab === 'questions' && <Questions productId={product.id} questions={questions} />}
                </View>

                {together.length > 0 && (
                    <>
                        <SectionTitle first="FREQUENTLY" second="BOUGHT TOGETHER" style={{ paddingHorizontal: 16, marginTop: 8 }} />
                        <ProductGrid products={together} />
                    </>
                )}
                {related.length > 0 && (
                    <>
                        <SectionTitle first="RELATED" second="PRODUCTS" style={{ paddingHorizontal: 16, marginTop: 8 }} />
                        <ProductGrid products={related} />
                    </>
                )}
            </ScrollView>
        </>
    );
}

function Reviews({ productId, data, onSubmitted }) {
    const router = useRouter();
    const { user, showToast } = useShop();
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [sending, setSending] = useState(false);

    const submit = async () => {
        if (!rating) return showToast('Pick a star rating first', 'error');
        setSending(true);
        try {
            await svc.submitReview(productId, { rating, comment: comment.trim() || undefined });
            showToast('Thanks for your review', 'success');
            setRating(0);
            setComment('');
            onSubmitted();
        } catch (e) {
            showToast(errorMessage(e, 'Could not send your review'), 'error');
        } finally {
            setSending(false);
        }
    };

    return (
        <View>
            {data.reviews.length === 0 && <Text style={styles.muted}>No reviews yet.</Text>}
            {data.reviews.map((r) => (
                <Card key={r.id} style={{ marginBottom: 10 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ fontWeight: '600', color: colors.ink }}>{r.authorName}</Text>
                        <Stars rating={r.rating} size={12} />
                    </View>
                    {!!r.comment && <Text style={[styles.body, { marginTop: 6 }]}>{r.comment}</Text>}
                </Card>
            ))}
            {user ? (
                <Card style={{ marginTop: 6 }}>
                    <Text style={styles.label}>Write a review</Text>
                    <View style={{ flexDirection: 'row', marginBottom: 10 }}>
                        {[1, 2, 3, 4, 5].map((n) => (
                            <Pressable key={n} onPress={() => setRating(n)} hitSlop={4}>
                                <Ionicons name={rating >= n ? 'star' : 'star-outline'} size={28} color={colors.accent} />
                            </Pressable>
                        ))}
                    </View>
                    <Input placeholder="What did you think? (optional)" value={comment} onChangeText={setComment} multiline style={{ marginBottom: 8 }} />
                    <Text style={[styles.muted, { fontSize: 12, marginBottom: 8 }]}>Only customers who bought this item can review it.</Text>
                    <Button title="Send review" onPress={submit} loading={sending} />
                </Card>
            ) : (
                <Button title="Log in to write a review" variant="outline" onPress={() => router.push('/login')} style={{ marginTop: 6 }} />
            )}
        </View>
    );
}

function Questions({ productId, questions }) {
    const router = useRouter();
    const { user, showToast } = useShop();
    const [text, setText] = useState('');
    const [sending, setSending] = useState(false);

    const ask = async () => {
        if (text.trim().length < 5) return showToast('Please write a bit more', 'error');
        setSending(true);
        try {
            await svc.askQuestion(productId, text.trim());
            showToast("Question sent. We'll email you when it's answered.", 'success');
            setText('');
        } catch (e) {
            showToast(errorMessage(e, 'Could not send your question'), 'error');
        } finally {
            setSending(false);
        }
    };

    return (
        <View>
            {questions.length === 0 && <Text style={styles.muted}>No answered questions yet.</Text>}
            {questions.map((q) => (
                <Card key={q.id} style={{ marginBottom: 10 }}>
                    <Text style={{ fontWeight: '600', color: colors.ink }}>Q: {q.question}</Text>
                    <Text style={[styles.body, { marginTop: 6 }]}>{q.answer ? `A: ${q.answer}` : 'Waiting for an answer'}</Text>
                </Card>
            ))}
            {user ? (
                <View style={{ marginTop: 6 }}>
                    <Input placeholder="Ask about size, fabric, fit…" value={text} onChangeText={setText} multiline />
                    <Button title="Ask a question" variant="outline" onPress={ask} loading={sending} />
                </View>
            ) : (
                <Button title="Log in to ask a question" variant="outline" onPress={() => router.push('/login')} style={{ marginTop: 6 }} />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    dots: { flexDirection: 'row', justifyContent: 'center', marginTop: 10 },
    dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border, marginHorizontal: 3 },
    dotOn: { backgroundColor: colors.accent, width: 18 },
    category: { fontSize: 12, color: colors.accentDark, letterSpacing: 1, textTransform: 'uppercase' },
    name: { fontSize: 22, fontWeight: '700', color: colors.ink, marginTop: 4 },
    ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
    muted: { color: colors.muted, fontSize: 13 },
    priceRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
    price: { fontSize: 24, fontWeight: '700', color: colors.ink },
    compare: { fontSize: 15, color: colors.muted, textDecorationLine: 'line-through', marginLeft: 10 },
    save: { fontSize: 13, color: colors.success, fontWeight: '600', marginLeft: 10 },
    label: { fontSize: 14, fontWeight: '600', color: colors.ink, marginTop: 18, marginBottom: 8 },
    sizes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    size: { minWidth: 48, height: 44, paddingHorizontal: 12, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
    sizeOn: { backgroundColor: colors.ink, borderColor: colors.ink },
    sizeText: { fontSize: 14, color: colors.ink, fontWeight: '500' },
    lowStock: { color: colors.danger, fontSize: 12, marginTop: 8 },
    perks: { marginTop: 16, gap: 4 },
    perk: { fontSize: 12, color: colors.muted },
    tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border, marginTop: 22, marginBottom: 14 },
    tab: { paddingVertical: 10, marginRight: 18 },
    tabOn: { borderBottomWidth: 2, borderBottomColor: colors.accent },
    tabText: { color: colors.muted, fontSize: 14 },
    body: { fontSize: 14, color: colors.ink, lineHeight: 21 },
    detailRow: { flexDirection: 'row', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.faint },
    detailKey: { width: 110, color: colors.muted, fontSize: 13 },
    detailValue: { flex: 1, color: colors.ink, fontSize: 13 },
});
