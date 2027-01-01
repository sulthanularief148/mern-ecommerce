import { useCallback, useState } from 'react';
import { useAction, useAdmin, usePageTitle } from '../context';
import { api } from '../lib/apiClient';
import { count } from '../lib/format';
import { useLoad } from '../lib/useLoad';
import { fetchProducts } from './Products';
import { Loaded, Thumb } from '../components/bits';
import PhotoPicker from '../components/PhotoPicker';
import { Button, Empty, Field, IconButton, Sheet, Switch } from '../components/ui';

const Collections = () => {
    usePageTitle('Collections');
    const { confirm } = useAdmin();
    const [run, busy] = useAction();
    const [form, setForm] = useState(null);
    const state = useLoad(useCallback(async () => {
        const [list, products] = await Promise.all([api.get('/api/collections/admin/list'), fetchProducts().catch(() => [])]);
        return list.data.data.collections.map((c) => ({ ...c, count: products.filter((p) => p.collectionName === c.name).length }));
    }, []));
    const save = async (e) => {
        e.preventDefault();
        const data = new FormData();
        data.append('name', form.name.trim());
        data.append('description', form.description.trim());
        const photo = form.photos[0];
        if (photo) data.append(typeof photo === 'string' ? 'imageUrl' : 'image', photo);
        if (await run(() => (form.id ? api.patch(`/api/collections/admin/${form.id}`, data) : api.post('/api/collections/admin', data)), { done: 'Collection saved' })) { setForm(null); state.reload(); }
    };
    const toggle = async (c, active) => { if (await run(() => api.patch(`/api/collections/admin/${c.id}`, { active }), { done: active ? 'Collection is showing' : 'Collection is hidden', key: c.id })) state.reload(); };
    const remove = async (c) => { if (await confirm({ title: `Delete ${c.name}?`, text: 'The products in it stay in the store.', no: 'Keep it' }) && await run(() => api.delete(`/api/collections/admin/${c.id}`), { done: 'Collection deleted' })) state.reload(); };
    return (
        <>
            <Button className="mb-4 w-full md:w-auto" onClick={() => setForm({ name: '', description: '', photos: [] })}>New collection</Button>
            <Loaded state={state}>
                {(list) => (list.length === 0 ? <Empty icon="gift" title="No collections yet">Group products for a season or a festival, like Pongal or School uniforms.</Empty> : (
                    <ul className="grid gap-4 md:grid-cols-2">{list.map((c) => <li key={c.id} className="rounded-lg border border-line bg-white p-4"><div className="flex items-start gap-3">{c.imageUrl && <Thumb src={c.imageUrl} className="h-16 w-16" />}<div className="min-w-0 flex-1"><p className="font-semibold">{c.name}</p><p className="text-[15px] text-muted">{c.description}</p><p className="text-[15px]">{count(c.count, 'product')}</p></div><IconButton icon="edit" label={`Edit ${c.name}`} onClick={() => setForm({ id: c.id, oldName: c.name, name: c.name, description: c.description || '', photos: c.imageUrl ? [c.imageUrl] : [] })} /><IconButton icon="trash" label={`Delete ${c.name}`} onClick={() => remove(c)} className="!text-muted" /></div><Switch checked={c.active} onChange={(v) => toggle(c, v)} label={c.active ? 'Showing' : 'Hidden'} disabled={busy === c.id} /></li>)}</ul>
                ))}
            </Loaded>
            <Sheet open={Boolean(form)} onClose={() => setForm(null)} title={form?.id ? 'Edit collection' : 'New collection'}>
                {form && <form onSubmit={save} className="space-y-4">
                    <Field label="Name" required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} hint={form.id && form.name !== form.oldName ? 'Products keep the old name. Choose the new one on each product.' : 'Then choose it on each product, under More details'} />
                    <Field label="Short text (optional)" maxLength={300} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                    <div><p className="mb-2 text-[15px] font-medium">Picture (optional)</p><PhotoPicker max={1} shape="aspect-[16/9]" photos={form.photos} onChange={(photos) => setForm({ ...form, photos })} /></div>
                    <Button type="submit" busy={busy === 'busy'} className="w-full">Save collection</Button>
                </form>}
            </Sheet>
        </>
    );
};

export default Collections;
