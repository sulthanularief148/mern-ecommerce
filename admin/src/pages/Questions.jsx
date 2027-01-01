import { useCallback, useState } from 'react';
import { useAction, usePageTitle } from '../context';
import { api } from '../lib/apiClient';
import { dateTime } from '../lib/format';
import { useLoad } from '../lib/useLoad';
import { Loaded, Thumb } from '../components/bits';
import { Button, Empty, Field, Sheet, Tabs } from '../components/ui';

const Questions = () => {
    usePageTitle('Questions');
    const [run, busy] = useAction();
    const [show, setShow] = useState('open');
    const [asked, setAsked] = useState(null);
    const [answer, setAnswer] = useState('');
    const state = useLoad(useCallback(async () => (await api.get('/api/questions/admin/list')).data.data.questions, []));
    const save = async () => { if (await run(() => api.patch(`/api/questions/admin/${asked.id}`, { answer: answer.trim() }), { done: 'Answer is on the product page' })) { setAsked(null); state.reload(); } };
    return (
        <Loaded state={state}>
            {(all) => {
                const open = all.filter((q) => !q.answer);
                const rows = show === 'open' ? open : all.filter((q) => q.answer);
                return (
                    <>
                        <Tabs value={show} onChange={setShow} tabs={[{ value: 'open', label: 'To answer', count: open.length }, { value: 'done', label: 'Answered', count: all.length - open.length }]} />
                        {rows.length === 0 ? <Empty icon="chat" title={show === 'open' ? 'No questions waiting' : 'Nothing answered yet'}>Shoppers can ask about a product on its page.</Empty> : (
                            <ul className="divide-y divide-line">{rows.map((q) => (
                                <li key={q.id} className="flex gap-3 py-4"><Thumb src={q.product?.images?.[0]} className="h-16 w-[52px]" /><div className="min-w-0 flex-1"><p className="truncate text-sm text-muted">{q.product?.name}</p><p className="font-medium">{q.question}</p>{q.answer && <p className="mt-1">{q.answer}</p>}<p className="mt-1 text-sm text-muted">{q.user?.name}, {dateTime(q.createdAt)}</p><Button size="sm" variant={q.answer ? 'quiet' : 'primary'} className="mt-3" onClick={() => { setAsked(q); setAnswer(q.answer || ''); }}>{q.answer ? 'Edit answer' : 'Answer'}</Button></div></li>
                            ))}</ul>
                        )}
                        <Sheet open={Boolean(asked)} onClose={() => setAsked(null)} title="Your answer" footer={<Button className="w-full" onClick={save} busy={Boolean(busy)} disabled={!answer.trim()}>Post answer</Button>}>
                            <p className="mb-4 font-medium">{asked?.question}</p><Field as="textarea" label="Answer" value={answer} maxLength={1000} onChange={(e) => setAnswer(e.target.value)} hint="Everyone can read this on the product page" />
                        </Sheet>
                    </>
                );
            }}
        </Loaded>
    );
};

export default Questions;
