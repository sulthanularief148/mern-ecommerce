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
            band(angle, c, s(59), s(60.5), s(84)),
            band(angle, b, s(6), s(13), s(84)),
            band(angle, a, s(28), s(54), s(84)),
        ]).join(','),
    };
}

// Cuts zigzag teeth into the top or bottom edge. The teeth keep their size
// however wide the cloth is.
function pinked(tooth, top, bottom) {
    const edge = (from, at, place) => `conic-gradient(from ${from}deg at ${at}, #0000, #000 1deg 89deg, #0000 90deg) ${place}`;
    const layers = [
        top && edge(135, 'top', `top/${tooth}px ${bottom ? '51%' : '100%'} repeat-x`),
        bottom && edge(-45, 'bottom', `bottom/${tooth}px ${top ? '51%' : '100%'} repeat-x`),
    ].filter(Boolean).join(',');
    return layers ? { WebkitMask: layers, mask: layers } : {};
}

const Fabric = ({ weave = 'indigo', scale = 1, tooth = 14, top = true, bottom = true, className = '', style, children }) => (
    <div className={className} style={{ ...weaveStyle(weave, scale), ...pinked(tooth, top, bottom), ...style }}>{children}</div>
);

export default Fabric;
