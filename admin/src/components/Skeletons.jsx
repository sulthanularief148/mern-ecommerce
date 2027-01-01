import { useEffect, useState } from 'react';

export const CardSkeleton = () => (
    <div aria-hidden="true">
        <div className="skeleton aspect-[4/5] rounded-swatch" />
        <div className="skeleton mt-3 h-4 w-4/5 rounded" />
        <div className="skeleton mt-2 h-4 w-2/5 rounded" />
    </div>
);

export const GridSkeleton = ({ count = 8 }) => (
    <div className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4">
        {Array.from({ length: count }, (_, i) => <CardSkeleton key={i} />)}
    </div>
);

export const RowsSkeleton = ({ count = 4 }) => (
    <div className="space-y-4" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
            <div key={i} className="flex gap-4">
                <div className="skeleton h-24 w-20 rounded-swatch" />
                <div className="flex-1 space-y-3 pt-2"><div className="skeleton h-4 w-3/4 rounded" /><div className="skeleton h-4 w-1/3 rounded" /></div>
            </div>
        ))}
    </div>
);

export const PageSkeleton = () => <div className="page py-6"><RowsSkeleton /></div>;

// The free server sleeps when nobody visits. If the first load takes long,
// say so, or an empty screen looks broken.
export const SlowNote = ({ after = 4000 }) => {
    const [slow, setSlow] = useState(false);
    useEffect(() => {
        const timer = setTimeout(() => setSlow(true), after);
        return () => clearTimeout(timer);
    }, [after]);
    return (
        <p role="status" className={`py-3 text-center text-muted transition-opacity ${slow ? 'opacity-100' : 'opacity-0'}`}>
            {slow ? 'Still loading. The first visit can take a few seconds.' : ''}
        </p>
    );
};
