import { useCallback, useState } from 'react';
import { useAction, useAdmin, usePageTitle } from '../context';
import { api } from '../lib/apiClient';
import { shortDate } from '../lib/dates';
import { useLoad } from '../lib/useLoad';
import { Loaded, Thumb } from '../components/bits';
import { Button, Chip, Empty, IconButton, Stars } from '../components/ui';

const Reviews = () => {
    usePageTitle('Reviews');
    const { confirm } = useAdmin();
    const [run] = useAction();
    const [low, setLow] = useState(false);
    const [limit, setLimit] = useState(50);
    const state = useLoad(useCallback(async () => (await api.get('/api/reviews/admin/list', { params: { limit } })).data.data, [limit]));
    const remove = async (r) => {
        if (await confirm({ title: 'Delete this review?', text: `The review by ${r.customerName} disappears from the store. This can't be undone.`, no: 'Keep it' }) && await run(() => api.delete(`/api/reviews/admin/${r.id}`), { done: 'Review deleted' })) state.reload();
    };
    return (
        <Loaded state={state}>
            {(d) => {
                const rows = d.reviews.filter((r) => !low || r.rating <= 2);
                return (
                    <>
                        <div className="mb-3 flex gap-2"><Chip active={!low} onClick={() => setLow(false)}>All</Chip><Chip active={low} onClick={() => setLow(true)}>1 and 2 stars</Chip></div>
                        {rows.length === 0 ? <Empty icon="star" title="No reviews here">People who bought something can review it.</Empty> : <ul className="divide-y divide-line">{rows.map((r) => <li key={r.id} className="flex gap-3 py-4"><Thumb src={r.productImage} className="h-16 w-[52px]" /><div className="min-w-0 flex-1"><p className="truncate font-medium">{r.productName}</p><Stars value={r.rating} />{r.comment && <p className="mt-1">{r.comment}</p>}<p className="mt-1 text-sm text-muted">{r.customerName}, {shortDate(r.createdAt)}</p></div><IconButton icon="trash" label="Delete review" onClick={() => remove(r)} className="!text-muted" /></li>)}</ul>}
                        {d.total > d.reviews.length && <div className="mt-5 text-center"><Button variant="secondary" onClick={() => setLimit((n) => Math.min(100, n + 50))}>Show more</Button></div>}
                    </>
                );
            }}
        </Loaded>
    );
};

export default Reviews;
