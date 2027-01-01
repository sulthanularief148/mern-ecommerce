// The one place the store's logo is drawn: a shirt whose collar forms a W.
// The same artwork is in /brand, in the favicon and in the phone app.
export const LogoMark = ({ onDark = false, className = 'h-8 w-8' }) => {
    const ground = onDark ? '#262C7C' : '#FFFFFF';
    return (
        <svg viewBox="2.5 5 59 52" className={className} aria-hidden="true">
            <path
                fill={onDark ? '#FFFFFF' : '#262C7C'} stroke={onDark ? '#FFFFFF' : '#262C7C'} strokeWidth="3" strokeLinejoin="round"
                d="M20.5 12.5L8.5 19.5L4.5 31L14 35L16.5 32V55H47.5V32L50 35L59.5 31L55.5 19.5L43.5 12.5L32 24Z"
            />
            <path
                fill="#D8383F" stroke={ground} strokeWidth="2.2" strokeLinejoin="round"
                d="M18.5 7.5L21.5 35L32 21.5L25.5 7.5ZM45.5 7.5L42.5 35L32 21.5L38.5 7.5Z"
            />
            <circle cx="32" cy="36.5" r="2.3" fill={onDark ? '#262C7C' : '#F6B42C'} />
            <circle cx="32" cy="46" r="2.3" fill={onDark ? '#262C7C' : '#F6B42C'} />
        </svg>
    );
};

const Logo = ({ onDark = false, size = 'md', className = '' }) => (
    <span className={`inline-flex items-center gap-2 ${className}`}>
        <LogoMark onDark={onDark} className={size === 'lg' ? 'h-11 w-12' : 'h-8 w-9'} />
        <span className={`display whitespace-nowrap ${size === 'lg' ? 'text-[1.7rem]' : 'text-xl'} ${onDark ? 'text-white' : 'text-ink'}`}>
            Webfarm&rsquo;s Wear
        </span>
    </span>
);

export default Logo;
