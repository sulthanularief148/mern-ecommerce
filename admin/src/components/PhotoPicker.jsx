import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { shrinkImage } from '../lib/shrinkImage';
import Icon from './Icon';
import { Spinner } from './ui';

// `photos` holds saved addresses (text) and newly picked files.
const Photo = ({ photo }) => {
    const src = useMemo(() => (typeof photo === 'string' ? photo : URL.createObjectURL(photo)), [photo]);
    useEffect(() => () => { if (typeof photo !== 'string') URL.revokeObjectURL(src); }, [photo, src]);
    return <img src={src} alt="" className="h-full w-full object-cover" />;
};

const PhotoPicker = ({ photos, onChange, max = 4, shape = 'aspect-[4/5]', error }) => {
    const input = useRef(null);
    const [busy, setBusy] = useState(false);

    const pick = async (e) => {
        const files = [...e.target.files].slice(0, max === 1 ? 1 : max - photos.length);
        e.target.value = '';
        setBusy(true);
        try {
            const ready = await Promise.all(files.map(shrinkImage));
            onChange(max === 1 ? ready : [...photos, ...ready]);
        } catch (err) {
            toast.error(err.message);
        }
        setBusy(false);
    };

    return (
        <div>
            <div className={max === 1 ? '' : 'grid grid-cols-4 gap-2 md:max-w-lg md:gap-3'}>
                {photos.map((photo, i) => (
                    <div key={typeof photo === 'string' ? photo : `${photo.name}${photo.lastModified}${i}`} className={`relative overflow-hidden rounded-swatch bg-cloth ${shape}`}>
                        <Photo photo={photo} />
                        <button type="button" aria-label="Remove this photo" onClick={() => onChange(photos.filter((_, n) => n !== i))} className="absolute right-1 top-1 grid h-8 w-8 place-items-center rounded-full bg-white text-ink shadow-lift"><Icon name="close" className="h-4 w-4" /></button>
                        {i === 0 && max > 1 && <span className="absolute inset-x-0 bottom-0 bg-ink/75 py-0.5 text-center text-sm font-medium text-white">Main</span>}
                    </div>
                ))}
                {photos.length < max && (
                    <button type="button" onClick={() => input.current.click()} disabled={busy} className={`grid w-full place-items-center rounded-swatch border-2 border-dashed text-indigo-600 hover:bg-indigo-50 ${error ? 'border-madder-500' : 'border-indigo-200'} ${shape}`}>
                        <span className="flex flex-col items-center gap-1 text-[15px] font-medium">{busy ? <Spinner className="h-6 w-6" /> : <Icon name="camera" />}{photos.length ? 'Add' : 'Photo'}</span>
                    </button>
                )}
            </div>
            <input ref={input} type="file" accept="image/*" multiple={max > 1} onChange={pick} className="hidden" />
            {error && <p className="mt-2 text-sm text-madder-600">{error}</p>}
        </div>
    );
};

export default PhotoPicker;
