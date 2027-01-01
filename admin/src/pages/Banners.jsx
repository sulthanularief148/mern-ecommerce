import { useCallback, useState } from 'react';
import { useAction, useAdmin, usePageTitle } from '../context';
import { api } from '../lib/apiClient';
import { useLoad } from '../lib/useLoad';
import { Loaded } from '../components/bits';
import PhotoPicker from '../components/PhotoPicker';
import { Button, Empty, Field, IconButton, Sheet, Switch } from '../components/ui';

const SLOTS = { HERO: 'Top of the home page', PROMO: 'Middle of the home page', EDITORS_PICK: 'Our picks row' };
const BLANK = { slot: 'HERO', title: '', subtitle: '', linkUrl: '/shop', ctaLabel: 'Shop now', sortOrder: '0', photos: [] };

const Banners = () => {
    usePageTitle('Banners');
    const { confirm } = useAdmin();
    const [run, busy] = useAction();
    const [form, setForm] = useState(null);
    const [error, setError] = useState('');
    const state = useLoad(useCallback(async () => (await api.get('/api/banners/admin/list')).data.data.banners, []));
    const bind = (key) => ({ value: form?.[key] ?? '', onChange: (e) => setForm({ ...form, [key]: e.target.value }) });
    const edit = (b) => { setError(''); setForm({ id: b.id, slot: b.slot, title: b.title, subtitle: b.subtitle || '', linkUrl: b.linkUrl || '', ctaLabel: b.ctaLabel || '', sortOrder: String(b.sortOrder), photos: [b.imageUrl] }); };

    const save = async (e) => {
        e.preventDefault();
        const photo = form.photos[0];
        if (!photo) { setError('Add a picture'); return; }
        const data = new FormData();
        ['slot', 'title', 'subtitle', 'linkUrl', 'ctaLabel', 'sortOrder'].forEach((k) => data.append(k, form[k].trim()));
        data.append(typeof photo === 'string' ? 'imageUrl' : 'image', photo);
        if (await run(() => (form.id ? api.patch(`/api/banners/admin/${form.id}`, data) : api.post('/api/banners/admin', data)), { done: 'Banner saved' })) { setForm(null); state.reload(); }
    };
    const toggle = async (b, active) => { if (await run(() => api.patch(`/api/banners/admin/${b.id}`, { active }), { done: active ? 'Banner is showing' : 'Banner is hidden', key: b.id })) state.reload(); };
    const remove = async (b) => { if (await confirm({ title: 'Delete this banner?', text: `"${b.title}" disappears from the home page.`, no: 'Keep it' }) && await run(() => api.delete(`/api/banners/admin/${b.id}`), { done: 'Banner deleted' })) state.reload(); };

    return (
        <>
            <Button className="mb-4 w-full md:w-auto" onClick={() => { setError(''); setForm(BLANK); }}>New banner</Button>
            <Loaded state={state}>
                {(banners) => (banners.length === 0 ? <Empty icon="image" title="No banners yet">The home page shows your own cloth design until you add one.</Empty> : (
                    <div className="space-y-7">{Object.entries(SLOTS).map(([slot, label]) => {
                        const list = banners.filter((b) => b.slot === slot);
                        return list.length > 0 && <section key={slot}><h2 className="mb-2 text-lg font-semibold">{label}</h2><ul className="grid gap-4 md:grid-cols-2">{list.map((b) => <li key={b.id} className="overflow-hidden rounded-lg border border-line bg-white"><img src={b.imageUrl} alt="" loading="lazy" className={`aspect-[16/8] w-full object-cover ${b.active ? '' : 'opacity-40'}`} /><div className="p-4"><div className="flex items-start gap-1"><div className="min-w-0 flex-1"><p className="font-semibold">{b.title}</p><p className="text-[15px] text-muted">{b.subtitle}</p></div><IconButton icon="edit" label="Edit" onClick={() => edit(b)} /><IconButton icon="trash" label="Delete" onClick={() => remove(b)} className="!text-muted" /></div><Switch checked={b.active} onChange={(v) => toggle(b, v)} label={b.active ? 'Showing' : 'Hidden'} disabled={busy === b.id} /></div></li>)}</ul></section>;
                    })}</div>
                ))}
            </Loaded>
            <Sheet open={Boolean(form)} onClose={() => setForm(null)} title={form?.id ? 'Edit banner' : 'New banner'}>
                {form && <form onSubmit={save} className="space-y-4">
                    <PhotoPicker max={1} shape="aspect-[16/9]" photos={form.photos} onChange={(photos) => { setForm({ ...form, photos }); setError(''); }} error={error} />
                    <Field as="select" label="Where it shows" {...bind('slot')}>{Object.entries(SLOTS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Field>
                    <Field label="Headline" required maxLength={160} placeholder="Pongal sale is on" {...bind('title')} />
                    <Field label="Small text" maxLength={300} {...bind('subtitle')} />
                    <div className="grid grid-cols-2 gap-3"><Field label="Button text" maxLength={60} {...bind('ctaLabel')} /><Field label="Opens" placeholder="/shop?sale=1" {...bind('linkUrl')} /></div>
                    <Field label="Order" type="number" hint="Lower numbers come first" {...bind('sortOrder')} />
                    <Button type="submit" busy={busy === 'busy'} className="w-full">Save banner</Button>
                </form>}
            </Sheet>
        </>
    );
};

export default Banners;
