// Phone cameras make photos of 5 to 10 MB, more than the server accepts in
// one go. Shrink them in the browser first; 1400 px is plenty for the store.
const MAX_SIDE = 1400;

export async function shrinkImage(file) {
    if (!file.type.startsWith('image/')) throw new Error('Choose a photo (JPG, PNG or WEBP)');
    let bitmap;
    try {
        bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
        throw new Error("This photo type can't be read here. Save it as a JPG and try again.");
    }
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const draw = canvas.getContext('2d');
    draw.fillStyle = '#FFFFFF';
    draw.fillRect(0, 0, canvas.width, canvas.height);
    draw.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.84));
    return new File([blob], `${file.name.replace(/\.\w+$/, '') || 'photo'}.jpg`, { type: 'image/jpeg' });
}
