// Photo sizes for the phone, made by Cloudinary on the way. Lists show only
// the garment (the top of the photo, with the model's face, is cut away),
// like client/src/lib/productImage.js. The product page shows the full photo.
const LIST = 'c_crop,g_north,x_0,y_0.38,w_1.0,h_0.62/c_fill,ar_4:5,g_center,w_500,q_auto,f_auto';
const FULL = 'w_1080,c_limit,q_auto,f_auto';

const change = (url, how) => (typeof url === 'string' && url.includes('res.cloudinary.com') ? url.replace('/upload/', `/upload/${how}/`) : url);

export const listPhoto = (url) => change(url, LIST);
export const fullPhoto = (url) => change(url, FULL);
