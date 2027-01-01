import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';

const BUTTON = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 active:bg-indigo-900',
    secondary: 'border border-indigo-600 bg-white text-indigo-600 hover:bg-indigo-50',
    quiet: 'bg-cloth text-ink hover:bg-indigo-100',
    danger: 'border border-madder-500 bg-white text-madder-600 hover:bg-madder-50',
    light: 'bg-white text-indigo-600 hover:bg-indigo-50',
};

export const Button = ({ to, variant = 'primary', size = 'md', busy = false, className = '', children, ...rest }) => {
    const look = `inline-flex select-none items-center justify-center gap-2 rounded-lg text-center font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
        size === 'sm' ? 'min-h-10 px-4 text-[15px]' : 'min-h-11 px-5 text-base'
    } ${BUTTON[variant]} ${className}`;
    if (to) return <Link to={to} className={look} {...rest}>{children}</Link>;
    return (
        <button type="button" {...rest} disabled={busy || rest.disabled} aria-busy={busy || undefined} className={look}>
            {busy && <Spinner />}
            {children}
        </button>
    );
};

export const Spinner = ({ className = 'h-4 w-4' }) => (
    <span className={`inline-block animate-spin rounded-full border-2 border-current border-r-transparent ${className}`} aria-hidden="true" />
);

export const IconButton = ({ icon, label, className = '', filled, count = 0, to, ...rest }) => {
    const look = `relative grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink hover:bg-cloth ${className}`;
    const inside = (
        <>
            <Icon name={icon} filled={filled} />
            {count > 0 && <Badge>{count}</Badge>}
        </>
    );
    return to
        ? <Link to={to} aria-label={label} className={look} {...rest}>{inside}</Link>
        : <button type="button" aria-label={label} className={look} {...rest}>{inside}</button>;
};

export const Badge = ({ children }) => (
    <span className="price absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-madder-500 px-1 text-xs font-bold leading-none text-white">{children > 99 ? '99+' : children}</span>
);

const FIELD = 'w-full rounded-lg border bg-white px-3.5 py-3 text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';

export const Field = ({ label, error, hint, as: Tag = 'input', className = '', children, type, ...rest }) => {
    const id = useId();
    const [shown, setShown] = useState(false);
    const isPassword = type === 'password';
    return (
        <div className={className}>
            <label htmlFor={id} className="mb-1.5 block text-[15px] font-medium">{label}</label>
            <div className="relative">
                <Tag
                    id={id} type={Tag === 'input' ? (isPassword && shown ? 'text' : type || 'text') : undefined}
                    aria-invalid={Boolean(error)} aria-describedby={error || hint ? `${id}-note` : undefined}
                    className={`${FIELD} ${error ? 'border-madder-500' : 'border-line'} ${isPassword ? 'pr-12' : ''} ${Tag === 'select' ? 'appearance-none pr-10' : ''} ${Tag === 'textarea' ? 'min-h-28' : ''}`}
                    {...rest}
                >{children}</Tag>
                {Tag === 'select' && <Icon name="down" className="pointer-events-none absolute right-3.5 top-4 h-4 w-4 text-muted" />}
                {isPassword && (
                    <button type="button" onClick={() => setShown((s) => !s)} aria-label={shown ? 'Hide password' : 'Show password'} className={`absolute right-1 top-1 grid h-11 w-11 place-items-center ${shown ? 'text-indigo-600' : 'text-muted'}`}>
                        <Icon name="eye" className="h-5 w-5" />
                    </button>
                )}
            </div>
            {(error || hint) && <p id={`${id}-note`} className={`mt-1 text-sm ${error ? 'text-madder-600' : 'text-muted'}`}>{error || hint}</p>}
        </div>
    );
};

// A panel that slides up on phones and opens in the middle on larger
// screens. Built on <dialog>, so Escape, focus and the back gesture work.
export const Sheet = ({ open, onClose, title, children, footer, wide = false }) => {
    const ref = useRef(null);
    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return undefined;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
        document.documentElement.style.overflow = open ? 'hidden' : '';
        return () => { document.documentElement.style.overflow = ''; };
    }, [open]);
    return (
        <dialog
            ref={ref} className={`sheet ${wide ? 'wide' : ''}`} aria-label={title}
            onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}
        >
            {open && (
                <>
                    <div className="flex items-center justify-between gap-4 border-b border-line py-2 pl-5 pr-2">
                        <h2 className="text-lg font-semibold">{title}</h2>
                        <IconButton icon="close" label="Close" onClick={onClose} />
                    </div>
                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5">{children}</div>
                    {footer ? <div className="safe-b border-t border-line"><div className="px-5 py-3">{footer}</div></div> : <div className="safe-b" />}
                </>
            )}
        </dialog>
    );
};

export const Chip = ({ active, className = '', children, ...rest }) => (
    <button
        type="button" aria-pressed={active} {...rest}
        className={`inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full border px-4 text-[15px] font-medium transition-colors ${active ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-line bg-white text-ink hover:border-indigo-400'} ${className}`}
    >{children}</button>
);

export const Stars = ({ value = 0, count, size = 'h-4 w-4', onPick }) => (
    <span className="inline-flex items-center gap-1.5" role={onPick ? 'radiogroup' : 'img'} aria-label={onPick ? 'Your rating' : `Rated ${value} out of 5`}>
        <span className="inline-flex">
            {[1, 2, 3, 4, 5].map((n) => {
                const star = (
                    <svg viewBox="0 0 20 20" className={size} aria-hidden="true">
                        <path fill={value >= n - 0.25 ? '#F6B42C' : '#DADDEA'} d="m10 1.8 2.5 5.3 5.7.8-4.1 4.1 1 5.8-5.1-2.8-5.1 2.8 1-5.8L1.8 7.9l5.7-.8Z" />
                    </svg>
                );
                return onPick
                    ? <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => onPick(n)} className="p-1">{star}</button>
                    : <span key={n}>{star}</span>;
            })}
        </span>
        {count !== undefined && <span className="price text-sm text-muted">{count}</span>}
    </span>
);

export const Empty = ({ icon, title, children, action }) => (
    <div className="mx-auto flex max-w-sm flex-col items-center px-4 py-16 text-center">
        <span className="mb-5 grid h-20 w-20 place-items-center rounded-full bg-indigo-50 text-indigo-600"><Icon name={icon} className="h-9 w-9" /></span>
        <h2 className="text-xl font-semibold">{title}</h2>
        {children && <p className="mt-2 text-muted">{children}</p>}
        {action && <div className="mt-6">{action}</div>}
    </div>
);

export const ErrorState = ({ message, onRetry }) => (
    <Empty icon="alert" title="This didn't load" action={<Button onClick={onRetry}>Try again</Button>}>{message}</Empty>
);

export const SectionHead = ({ title, to, linkText = 'See all', children }) => (
    <div className="mb-3 flex items-end justify-between gap-4">
        <h2 className="text-xl font-semibold">{title}</h2>
        {to && <Link to={to} className="shrink-0 py-1 font-semibold text-indigo-600 underline decoration-indigo-200 decoration-2 underline-offset-4 hover:decoration-indigo-600">{linkText}</Link>}
        {children}
    </div>
);

// A tappable row, used for menus and settings lists.
export const Row = ({ icon, title, note, to, onClick, href, tone = '' }) => {
    const Tag = to ? Link : href ? 'a' : 'button';
    return (
        <Tag to={to} href={href} type={Tag === 'button' ? 'button' : undefined} onClick={onClick} className={`flex min-h-14 w-full items-center gap-4 py-2.5 text-left hover:text-indigo-600 ${tone}`}>
            {icon && <Icon name={icon} className="h-[22px] w-[22px] text-indigo-600" />}
            <span className="min-w-0 flex-1">
                <span className="block font-medium">{title}</span>
                {note && <span className="block text-sm text-muted">{note}</span>}
            </span>
            {(to || href) && <Icon name="next" className="h-4 w-4 text-muted" />}
        </Tag>
    );
};

export const Switch = ({ checked, onChange, label, note, disabled }) => (
    <label className={`flex items-center justify-between gap-4 py-2 ${disabled ? 'opacity-60' : 'cursor-pointer'}`}>
        <span className={label ? '' : 'sr-only'}><span className="block font-medium">{label}</span>{note && <span className="block text-sm text-muted">{note}</span>}</span>
        <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span aria-hidden="true" className="relative h-7 w-12 shrink-0 rounded-full bg-line transition-colors after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-leaf-600 peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-400" />
    </label>
);

// Tabs inside a page. Slides sideways when they don't fit.
export const Tabs = ({ tabs, value, onChange }) => (
    <div role="tablist" className="rail -mx-4 mb-4 gap-5 border-b border-line px-4 md:mx-0 md:px-0">
        {tabs.map((t) => (
            <button key={t.value} type="button" role="tab" aria-selected={value === t.value} onClick={() => onChange(t.value)} className={`-mb-px flex min-h-11 items-center gap-2 whitespace-nowrap border-b-2 font-medium ${value === t.value ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-muted hover:text-ink'}`}>
                {t.label}{t.count !== undefined && <span className="price rounded-full bg-cloth px-2 text-sm text-ink">{t.count}</span>}
            </button>
        ))}
    </div>
);

export const SearchBox = ({ value, onChange, placeholder }) => (
    <div className="relative min-w-0 flex-1">
        <Icon name="search" className="pointer-events-none absolute left-3.5 top-3 h-5 w-5 text-muted" />
        <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="h-11 w-full rounded-lg border border-line bg-white pl-11 pr-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
    </div>
);

export const Panel = ({ title, action, className = '', children }) => (
    <section className={`rounded-lg border border-line bg-white p-4 md:p-5 ${className}`}>
        {title && <div className="mb-3 flex items-center justify-between gap-3"><h2 className="text-lg font-semibold">{title}</h2>{action}</div>}
        {children}
    </section>
);
