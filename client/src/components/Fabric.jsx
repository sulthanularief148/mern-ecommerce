// Cloth drawn in CSS: each category has its own Madras check, cut like a
// fabric sample with a zigzag (pinked) edge. This is the store's signature, so
// it is used for categories and banners without a photo, and nowhere else.
const band = (angle, color, from, to, repeat) => `repeating-linear-gradient(${angle}deg, ${color} ${from}px ${to}px, transparent ${to}px ${repeat}px)`;

const WEAVES = {
    indigo: { ground: '#262C7C', a: 'rgba(255,255,255,.16)', b: 'rgba(216,56,63,.75)', c: 'rgba(246,180,44,.85)' },
    madder: { ground: '#C9323A', a: 'rgba(18,21,63,.28)', b: 'rgba(255,255,255,.35)', c: 'rgba(246,180,44,.9)' },
    turmeric: { ground: '#F6B42C', a: 'rgba(255,255,255,.42)', b: 'rgba(38,44,124,.7)', c: 'rgba(216,56,63,.85)' },
    leaf: { ground: '#0E7453', a: 'rgba(255,255,255,.16)', b: 'rgba(18,21,63,.4)', c: 'rgba(246,180,44,.85)' },
    sky: { ground: '#8D97DA', a: 'rgba(255,255,255,.34)', b: 'rgba(38,44,124,.6)', c: 'rgba(216,56,63,.7)' },
};

const BY_CATEGORY = { Men: 'indigo', Women: 'madder', Kids: 'turmeric', Accessories: 'leaf' };
const REST = ['sky', 'leaf', 'madder', 'turmeric', 'indigo'];

export function weaveFor(name, index = 0) {
    return BY_CATEGORY[name] || REST[index % REST.length];
}

export function weaveStyle(weave, scale = 1) {
    const { ground, a, b, c } = WEAVES[weave] || WEAVES.indigo;
    const s = (n) => Math.round(n * scale * 10) / 10;
    return {
        backgroundColor: ground,
        backgroundImage: [0, 90].flatMap((angle) => [
            band(angle, c, s(58), s(60), s(72)),
            band(angle, b, s(6), s(12), s(72)),
            band(angle, a, s(24), s(48), s(72)),
        ]).join(','),
    };
}

// Zigzag along the chosen edges, as CSS clip-path points.
function pinked({ teeth = 14, depth = 5, top = true, bottom = true }) {
    const points = [];
    const step = 100 / (teeth * 2);
    for (let i = 0; i <= teeth * 2; i++) points.push(`${(i * step).toFixed(2)}% ${top && i % 2 === 0 ? `${depth}px` : '0px'}`);
    for (let i = teeth * 2; i >= 0; i--) points.push(`${(i * step).toFixed(2)}% ${bottom && i % 2 === 0 ? `calc(100% - ${depth}px)` : '100%'}`);
    return `polygon(${points.join(',')})`;
}

const Fabric = ({ weave = 'indigo', scale = 1, teeth, depth, top, bottom, className = '', style, children }) => (
    <div className={className} style={{ ...weaveStyle(weave, scale), clipPath: pinked({ teeth, depth, top, bottom }), ...style }}>
        {children}
    </div>
);

export default Fabric;
