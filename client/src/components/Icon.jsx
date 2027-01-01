// Line icons, all on a 24px grid and drawn in the text colour.
const PATHS = {
    home: 'M4 11.2 12 4l8 7.2V19a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19Z',
    shop: 'M8.5 4 4 6.5 3 11l3 1v8h12v-8l3-1-1-4.5L15.5 4a3.5 3.5 0 0 1-7 0Z',
    bag: 'M5.5 8h13l1 12.5h-15ZM8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5',
    heart: 'M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20.5c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5',
    search: 'M10.8 17.5a6.7 6.7 0 1 0 0-13.4 6.7 6.7 0 0 0 0 13.4ZM20 20l-4.4-4.4',
    back: 'M14.5 5 7.5 12l7 7',
    next: 'm9.5 5 7 7-7 7',
    down: 'm5 9 7 7 7-7',
    close: 'M6 6l12 12M18 6 6 18',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    check: 'm5 12.5 4.5 4.5L19 7.5',
    filter: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4ZM9 14.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4Z',
    sort: 'M7 5v14m0 0-3-3m3 3 3-3M17 19V5m0 0-3 3m3-3 3 3',
    truck: 'M3 6.5h11v10H3ZM14 10h4l3 3.5v3h-7M7 19.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM17.5 19.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
    returns: 'M4 9h10.5a5 5 0 0 1 0 10H8M4 9l4-4M4 9l4 4',
    cash: 'M3 7h18v10H3ZM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM6.5 10v4M17.5 10v4',
    card: 'M3 6h18v12H3ZM3 10.5h18M7 15h3',
    pin: 'M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
    box: 'M4 8l8-4 8 4v8.5l-8 4-8-4ZM4 8l8 4 8-4M12 12v8.5',
    gift: 'M4 11h16v9H4ZM3 7.5h18V11H3ZM12 7.5V20M12 7.5S10.5 3.5 8.3 3.5a2 2 0 0 0 0 4ZM12 7.5s1.5-4 3.7-4a2 2 0 0 1 0 4Z',
    help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9.5 9.5a2.5 2.5 0 1 1 3.7 2.2c-.8.4-1.2 1-1.2 1.8M12 16.7v.1',
    phone: 'M6 3.5h3l1.5 4.5-2 1.5a11 11 0 0 0 6 6l1.5-2 4.5 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4 5.7 2 2 0 0 1 6 3.5Z',
    mail: 'M3.5 6h17v12h-17ZM3.5 7l8.5 6.5L20.5 7',
    share: 'M12 15V4m0 0L8 8m4-4 4 4M5 13v6.5h14V13',
    edit: 'M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19ZM13.5 7l3.5 3.5',
    trash: 'M5 7h14M10 7V4.5h4V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5',
    eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12ZM12 14.8a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6Z',
    logout: 'M14 4.5H5v15h9M10 12h11m0 0-3.5-3.5M21 12l-3.5 3.5',
    download: 'M12 4v11m0 0-4-4m4 4 4-4M5 19.5h14',
    ruler: 'M3 15.5 15.5 3 21 8.5 8.5 21ZM7 11.5l2 2M10 8.5l2.5 2.5M13 5.5l2 2',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5.5l3.5 2',
    alert: 'M12 3.5 2.5 20h19ZM12 10v4.5M12 17.2v.1',
    play: 'M8 5.5v13l10.5-6.5Z',
};

const Icon = ({ name, className = 'h-6 w-6', filled = false }) => (
    <svg
        viewBox="0 0 24 24" aria-hidden="true" className={`shrink-0 ${className}`}
        fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
    >
        <path d={PATHS[name]} />
    </svg>
);

export default Icon;
