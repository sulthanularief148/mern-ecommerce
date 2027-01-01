import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../lib/theme';

// Madras cloth drawn with plain boxes: every category has its own check, cut
// like a fabric sample with a zigzag edge. Same patterns as
// client/src/components/Fabric.jsx.
const WEAVES = {
    indigo: { ground: '#262C7C', a: 'rgba(255,255,255,0.16)', b: 'rgba(216,56,63,0.75)', c: 'rgba(246,180,44,0.85)' },
    madder: { ground: '#C9323A', a: 'rgba(18,21,63,0.28)', b: 'rgba(255,255,255,0.35)', c: 'rgba(246,180,44,0.9)' },
    turmeric: { ground: '#F6B42C', a: 'rgba(255,255,255,0.42)', b: 'rgba(38,44,124,0.7)', c: 'rgba(216,56,63,0.85)' },
    leaf: { ground: '#0E7453', a: 'rgba(255,255,255,0.16)', b: 'rgba(18,21,63,0.4)', c: 'rgba(246,180,44,0.85)' },
    sky: { ground: '#8D97DA', a: 'rgba(255,255,255,0.34)', b: 'rgba(38,44,124,0.6)', c: 'rgba(216,56,63,0.7)' },
};
const BY_CATEGORY = { Men: 'indigo', Women: 'madder', Kids: 'turmeric', Accessories: 'leaf' };
const REST = ['sky', 'leaf', 'madder', 'turmeric', 'indigo'];

export const weaveFor = (name, index = 0) => BY_CATEGORY[name] || REST[index % REST.length];

// One repeat of the cloth is 84 wide: [colour, where it starts, how thick].
const BANDS = [['a', 28, 26], ['b', 6, 7], ['c', 59, 1.5]];

// A row of little squares turned on their corner, peeking over the edge.
function Teeth({ width, edge, tooth }) {
    const count = Math.ceil(width / tooth) + 1;
    const side = tooth / Math.SQRT2;
    return (
        <View style={[styles.teeth, { height: tooth / 2 }, edge === 'top' ? { top: -0.5 } : { bottom: -0.5 }]}>
            {Array.from({ length: count }, (_, i) => (
                <View
                    key={i}
                    style={{
                        position: 'absolute', width: side, height: side, backgroundColor: colors.white,
                        left: i * tooth - side / 2, [edge]: -side / 2, transform: [{ rotate: '45deg' }],
                    }}
                />
            ))}
        </View>
    );
}

export default function Fabric({ weave = 'indigo', scale = 1, tooth = 14, top = true, bottom = true, style, children }) {
    const [size, setSize] = useState({ width: 0, height: 0 });
    const cloth = WEAVES[weave] || WEAVES.indigo;
    const repeat = 84 * scale;
    const lines = (length, across) =>
        BANDS.flatMap(([color, from, thick]) =>
            Array.from({ length: Math.ceil(length / repeat) }, (_, i) => {
                const at = i * repeat + from * scale;
                const look = across ? { top: at, height: thick * scale, left: 0, right: 0 } : { left: at, width: thick * scale, top: 0, bottom: 0 };
                return <View key={`${across}${color}${i}`} style={[styles.band, look, { backgroundColor: cloth[color] }]} />;
            })
        );

    return (
        <View
            style={[{ backgroundColor: cloth.ground, overflow: 'hidden' }, style]}
            onLayout={(e) => {
                const { width, height } = e.nativeEvent.layout;
                setSize((old) => (old.width === width && old.height === height ? old : { width, height }));
            }}
        >
            <View style={StyleSheet.absoluteFill} pointerEvents="none">
                {lines(size.width, false)}
                {lines(size.height, true)}
            </View>
            {children}
            {top && size.width > 0 && <Teeth width={size.width} edge="top" tooth={tooth} />}
            {bottom && size.width > 0 && <Teeth width={size.width} edge="bottom" tooth={tooth} />}
        </View>
    );
}

const styles = StyleSheet.create({
    band: { position: 'absolute' },
    teeth: { position: 'absolute', left: 0, right: 0, overflow: 'hidden', pointerEvents: 'none' },
});
