// Same trick as client/src/lib/productImage.js: ask Cloudinary for a crop of
// the garment (no face) for list thumbnails. Full photos are used elsewhere.
const LISTING_CROP = 'c_crop,g_north,x_0,y_0.55,w_1.0,h_0.45/c_fill,ar_4:5,g_center';

export function listingImage(url) {
    if (!url || typeof url !== 'string' || !url.includes('/upload/')) return url;
    return url.replace('/upload/', `/upload/${LISTING_CROP}/`);
}
