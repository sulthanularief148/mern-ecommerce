import { useEffect, useRef, useState } from 'react';
import Icon from '../Icon';
import { IconButton } from '../ui';

const isFile = (url) => /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url) || url.includes('/video/upload/');
const youtube = (url) => url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/)?.[1];

const Slide = ({ item, name, eager, onOpen }) => {
    if (item.video) {
        const id = youtube(item.src);
        if (isFile(item.src)) return <video src={item.src} controls playsInline preload="metadata" className="h-full w-full bg-ink object-contain" />;
        if (id) return <iframe title={`${name} video`} src={`https://www.youtube-nocookie.com/embed/${id}`} allowFullScreen loading="lazy" className="h-full w-full" />;
        return <a href={item.src} target="_blank" rel="noreferrer" className="grid h-full w-full place-items-center bg-ink text-lg font-semibold text-white">Watch the video</a>;
    }
    return (
        <button type="button" onClick={onOpen} aria-label="See the photo full size" className="block h-full w-full cursor-zoom-in">
            <img src={item.src} alt={name} loading={eager ? 'eager' : 'lazy'} onError={(e) => { if (!e.currentTarget.src.endsWith('/placeholder-product.svg')) e.currentTarget.src = '/placeholder-product.svg'; }} className="h-full w-full object-cover" />
        </button>
    );
};

const Gallery = ({ product }) => {
    const items = [
        ...(product.images?.length ? product.images : ['/placeholder-product.svg']).map((src) => ({ src })),
        ...(product.videoUrl ? [{ src: product.videoUrl, video: true }] : []),
    ];
    const rail = useRef(null);
    const viewer = useRef(null);
    const [index, setIndex] = useState(0);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const el = rail.current;
        const onScroll = () => setIndex(Math.round(el.scrollLeft / el.clientWidth));
        el.addEventListener('scroll', onScroll, { passive: true });
        return () => el.removeEventListener('scroll', onScroll);
    }, []);
    useEffect(() => { if (open) viewer.current.showModal(); }, [open]);

    const go = (i) => rail.current.scrollTo({ left: i * rail.current.clientWidth, behavior: 'smooth' });

    return (
        <div className="md:flex md:flex-row-reverse md:gap-4">
            <div className="relative min-w-0 flex-1">
                <div ref={rail} className="rail !gap-0 bg-cloth md:rounded-swatch">
                    {items.map((item, i) => <div key={item.src} className="aspect-[4/5] w-full"><Slide item={item} name={product.name} eager={i === 0} onOpen={() => setOpen(true)} /></div>)}
                </div>
                {items.length > 1 && <span className="price absolute bottom-3 right-3 rounded-full bg-ink/75 px-3 py-1 text-sm font-medium text-white md:hidden">{index + 1} of {items.length}</span>}
            </div>
            {items.length > 1 && (
                <div className="rail px-4 pt-3 md:w-20 md:flex-col md:overflow-visible md:p-0">
                    {items.map((item, i) => (
                        <button key={item.src} type="button" onClick={() => go(i)} aria-label={item.video ? 'Video' : `Photo ${i + 1}`} aria-current={i === index} className={`h-20 w-16 overflow-hidden rounded-swatch border-2 bg-cloth md:h-24 md:w-20 ${i === index ? 'border-indigo-600' : 'border-transparent'}`}>
                            {item.video ? <span className="grid h-full place-items-center bg-ink text-white"><Icon name="play" filled /></span> : <img src={item.src} alt="" loading="lazy" className="h-full w-full object-cover" />}
                        </button>
                    ))}
                </div>
            )}
            {open && (
                <dialog ref={viewer} onClose={() => setOpen(false)} aria-label="Photos" className="m-0 h-dvh max-h-none w-screen max-w-none bg-white p-0">
                    <div className="flex h-full flex-col">
                        <div className="safe-t flex justify-end p-2"><IconButton icon="close" label="Close" onClick={() => viewer.current.close()} /></div>
                        <div className="min-h-0 flex-1 touch-pinch-zoom overflow-y-auto">
                            {items.filter((i) => !i.video).map((i) => <img key={i.src} src={i.src} alt={product.name} className="mx-auto mb-2 w-full max-w-3xl" />)}
                        </div>
                    </div>
                </dialog>
            )}
        </div>
    );
};

export default Gallery;
