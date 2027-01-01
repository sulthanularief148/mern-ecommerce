import { useCallback } from 'react';
import { useAction, useAdmin, usePageTitle } from '../context';
import { api } from '../lib/apiClient';
import { shortDate } from '../lib/dates';
import { downloadBlob } from '../lib/downloadBlob';
import { count } from '../lib/format';
import { useLoad } from '../lib/useLoad';
import { Loaded } from '../components/bits';
import { Button, Empty, IconButton } from '../components/ui';

const Newsletter = () => {
    usePageTitle('Email list');
    const { confirm } = useAdmin();
    const [run] = useAction();
    const state = useLoad(useCallback(async () => (await api.get('/api/newsletter/admin/list')).data.data.subscribers, []));
    const remove = async (s) => { if (await confirm({ title: 'Take this person off the list?', text: s.email, yes: 'Take off' }) && await run(() => api.delete(`/api/newsletter/admin/${s.id}`), { done: 'Taken off the list' })) state.reload(); };
    return (
        <Loaded state={state}>
            {(list) => (list.length === 0 ? <Empty icon="mail" title="Nobody signed up yet">People can leave their email at the bottom of your home page.</Empty> : (
                <>
                    <div className="mb-3 flex items-center justify-between gap-3"><p className="text-muted">{count(list.length, 'person', 'people')}</p><Button size="sm" variant="secondary" onClick={() => downloadBlob(`email,joined\n${list.map((s) => `${s.email},${s.createdAt.slice(0, 10)}`).join('\n')}\n`, 'email-list.csv')}>Download list</Button></div>
                    <ul className="divide-y divide-line">{list.map((s) => <li key={s.id} className="flex items-center gap-3 py-1.5"><span className="min-w-0 flex-1"><span className="block truncate">{s.email}</span><span className="text-sm text-muted">{shortDate(s.createdAt)}</span></span><IconButton icon="close" label={`Take ${s.email} off the list`} onClick={() => remove(s)} className="!text-muted" /></li>)}</ul>
                </>
            ))}
        </Loaded>
    );
};

export default Newsletter;
