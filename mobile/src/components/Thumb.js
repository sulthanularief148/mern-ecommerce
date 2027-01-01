import { Image } from 'expo-image';
import { listPhoto } from '../lib/productImage';
import { colors, radius } from '../lib/theme';

// Small product picture, used in the bag, orders and lists.
export default function Thumb({ src, width = 72 }) {
    return <Image source={listPhoto(src)} style={{ width, height: width * 1.25, borderRadius: radius.photo, backgroundColor: colors.cloth }} contentFit="cover" />;
}
