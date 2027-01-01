import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useShop } from '../../context/ShopContext';
import { fetchReviews, submitReview } from '../../services/reviewApi';
import { handleAxiosError } from '../../../utils/handleAxiosError';
import { shortDate } from '../../lib/dates';
import { Button, Field, Sheet, Stars } from '../ui';

const Reviews = ({ productId }) => {
    const { user } = useShop();
    const [data, setData] = useState(null);
    const [open, setOpen] = useState(false);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [busy, setBusy] = useState(false);

    const load = useCallback(() => fetchReviews(productId).then(setData).catch(() => setData({ reviews: [], failed: true })), [productId]);
    useEffect(() => { load(); }, [load]);

    const send = async () => {
        if (!rating) { toast.error('Tap a star to rate it first'); return; }
        setBusy(true);
        try {
            await submitReview(productId, { rating, comment: comment.trim() || undefined });
            toast.success('Thank you, your review is up');
            setOpen(false);
            load();
        } catch (error) {
            toast.error(handleAxiosError(error, "Your review didn't save. Please try again."));
        } finally {
            setBusy(false);
        }
    };

    return (
        <section aria-labelledby="reviews">
            <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                    <h2 id="reviews" className="display text-2xl">Reviews</h2>
                    {data?.reviewCount > 0 && <p className="mt-1 flex flex-wrap items-center gap-x-2 font-medium"><Stars value={data.averageRating} size="h-5 w-5" /><span className="whitespace-nowrap">{data.averageRating} from {data.reviewCount} {data.reviewCount === 1 ? 'buyer' : 'buyers'}</span></p>}
                </div>
                {user
                    ? <Button size="sm" variant="secondary" className="shrink-0 whitespace-nowrap" onClick={() => setOpen(true)}>Write a review</Button>
                    : <Button size="sm" variant="secondary" to={`/login?next=${encodeURIComponent(`/product/${productId}`)}`}>Sign in to review</Button>}
            </div>
            {!data ? <div className="skeleton h-20 rounded-swatch" /> : data.failed ? (
                <p className="text-muted">The reviews didn&rsquo;t load. <button type="button" onClick={load} className="font-semibold text-indigo-600 underline">Try again</button></p>
            ) : data.reviews.length === 0 ? (
                <p className="text-muted">No reviews yet. People who bought this can write the first one.</p>
            ) : (
                <ul className="divide-y divide-line">
                    {data.reviews.map((r) => (
                        <li key={r.id} className="py-4 first:pt-0">
                            <p className="flex items-center justify-between gap-4"><span className="font-semibold">{r.authorName}</span><span className="text-sm text-muted">{shortDate(r.createdAt)}</span></p>
                            <div className="my-1"><Stars value={r.rating} /></div>
                            {r.comment && <p className="whitespace-pre-line">{r.comment}</p>}
                        </li>
                    ))}
                </ul>
            )}
            <Sheet open={open} onClose={() => setOpen(false)} title="Write a review" footer={<Button onClick={send} busy={busy} className="w-full">Post review</Button>}>
                <p className="mb-2 font-medium">How many stars?</p>
                <Stars value={rating} onPick={setRating} size="h-9 w-9" />
                <Field as="textarea" label="What did you think? (optional)" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} placeholder="The fit, the cloth, how it washed..." className="mt-5" />
            </Sheet>
        </section>
    );
};

export default Reviews;
