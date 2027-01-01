import { useState } from 'react';
import { statusLabel } from '../lib/orders';
import { money, thumb } from '../lib/format';
import { PageSkeleton } from './Skeletons';
import { ErrorState } from './ui';

export const Thumb = ({ src, className = 'h-14 w-11' }) => (
    <span className={`block shrink-0 overflow-hidden rounded-swatch bg-cloth ${className}`}>
        <img src={thumb(src) || '/placeholder-product.svg'} alt="" loading="lazy" onError={(e) => { if (!e.currentTarget.src.endsWith('/placeholder-product.svg')) e.currentTarget.src = '/placeholder-product.svg'; }} className="h-full w-full object-cover" />
    </span>
);

const TONES = { good: 'bg-leaf-50 text-leaf-700', bad: 'bg-madder-50 text-madder-700', wait: 'bg-turmeric-100 text-turmeric-700', plain: 'bg-indigo-50 text-indigo-600', off: 'bg-cloth text-muted' };

export const Tag = ({ tone = 'plain', children }) => <span className={`inline-block whitespace-nowrap rounded px-2 py-0.5 text-sm font-semibold ${TONES[tone]}`}>{children}</span>;

export const OrderStatus = ({ status }) => <Tag tone={{ ORDER_PLACED: 'wait', DELIVERED: 'good', CANCELLED: 'bad' }[status]}>{statusLabel(status)}</Tag>;

export const StockCount = ({ n }) => <span className={`price ${n === 0 ? 'font-semibold text-madder-600' : n <= 5 ? 'font-semibold text-turmeric-700' : ''}`}>{n === 0 ? 'Sold out' : `${n} left`}</span>;

// Shows placeholders, then a retry, then the page.
export const Loaded = ({ state, children }) => {
    if (state.data) return children(state.data);
    if (state.error) return <ErrorState message={state.error} onRetry={state.reload} />;
    return <PageSkeleton />;
};

export const Stat = ({ label, value, note }) => (
    <div className="rounded-lg border border-line bg-white p-4">
        <p className="text-[15px] text-muted">{label}</p>
        <p className="mt-0.5 text-xl font-bold md:text-2xl">{value}</p>
        {note && <p className="text-sm text-muted">{note}</p>}
    </div>
);

// One measure over days. Tap or hover a bar to read it.
export const DayBars = ({ data, format = money, label }) => {
    const [at, setAt] = useState(null);
    const max = Math.max(...data.map((d) => d.value), 0);
    const total = data.reduce((n, d) => n + d.value, 0);
    const day = (date, long) => new Date(`${date}T00:00`).toLocaleDateString('en-IN', long ? { weekday: 'short', day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short' });
    const shown = at === null ? null : data[at];
    return (
        <figure>
            <figcaption className="mb-4" aria-live="polite"><span className="block text-2xl font-bold">{format(shown ? shown.value : total)}</span><span className="text-[15px] text-muted">{shown ? day(shown.date, true) : label}</span></figcaption>
            <div className="flex h-40 items-stretch gap-0.5 border-b border-line" onMouseLeave={() => setAt(null)}>
                {data.map((d, i) => (
                    <button key={d.date} type="button" aria-label={`${day(d.date, true)}: ${format(d.value)}`} onMouseEnter={() => setAt(i)} onFocus={() => setAt(i)} onClick={() => setAt(i)} className="flex flex-1 items-end justify-center">
                        <span className={`w-full max-w-[28px] rounded-t transition-colors ${at === i ? 'bg-indigo-600' : at === null ? 'bg-indigo-500' : 'bg-indigo-200'}`} style={{ height: d.value ? `${Math.max(2, (d.value / max) * 100)}%` : '0' }} />
                    </button>
                ))}
            </div>
            <div className="mt-1.5 flex justify-between text-sm text-muted"><span>{day(data[0].date)}</span><span>{day(data.at(-1).date)}</span></div>
        </figure>
    );
};

// Compares a few named amounts, longest first.
export const Bars = ({ items, format = money }) => {
    const max = Math.max(...items.map((i) => i.value), 1);
    return (
        <ul className="space-y-3">
            {items.map((i) => (
                <li key={i.label}><div className="flex justify-between gap-4"><span className="truncate">{i.label}</span><span className="price shrink-0 font-semibold">{format(i.value)}</span></div>{i.note && <p className="text-sm text-muted">{i.note}</p>}<div className="mt-1 h-2 rounded-r bg-indigo-500" style={{ width: `${Math.max(1, (i.value / max) * 100)}%` }} /></li>
            ))}
        </ul>
    );
};
