import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePageTitle } from '../context';
import { api } from '../lib/apiClient';
import { shortDate } from '../lib/dates';
import { count, money } from '../lib/format';
import { useLoad } from '../lib/useLoad';
import { Loaded } from '../components/bits';
import Table from '../components/Table';
import { Button, Empty, SearchBox } from '../components/ui';

const Customers = () => {
    usePageTitle('Customers');
    const navigate = useNavigate();
    const [text, setText] = useState('');
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    useEffect(() => { const t = setTimeout(() => { setSearch(text.trim()); setPage(1); }, 350); return () => clearTimeout(t); }, [text]);
    const state = useLoad(useCallback(async () => (await api.get('/api/customers', { params: { limit: 50, page, search: search || undefined } })).data.data, [search, page]));

    return (
        <>
            <div className="mb-4 flex"><SearchBox value={text} onChange={setText} placeholder="Name or email" /></div>
            <Loaded state={state}>
                {(d) => (
                    <>
                        <p className="price mb-2 text-[15px] text-muted">{count(d.total, 'customer')}</p>
                        <Table
                            rows={d.customers} onOpen={(c) => navigate(`/customers/${c.id}`)}
                            empty={<Empty icon="users" title={search ? 'No customer matches' : 'No customers yet'}>{search ? 'Try part of the name or email.' : 'People show up here when they create an account.'}</Empty>}
                            card={(c) => <span className="flex items-center justify-between gap-3"><span className="min-w-0"><b className="block truncate font-medium">{c.name}</b><span className="block truncate text-sm text-muted">{c.email}</span></span><span className="price shrink-0 text-right"><b className="font-semibold">{money(c.totalSpend)}</b><span className="block text-sm text-muted">{count(c.orderCount, 'order')}</span></span></span>}
                            columns={[{ title: 'Name', render: (c) => <b className="font-medium">{c.name}</b> }, { title: 'Email', render: (c) => c.email }, { title: 'Joined', render: (c) => shortDate(c.createdAt) }, { title: 'Orders', align: 'right', render: (c) => c.orderCount }, { title: 'Spent', align: 'right', render: (c) => <b className="font-semibold">{money(c.totalSpend)}</b> }]}
                        />
                        {d.totalPages > 1 && <div className="mt-5 flex items-center justify-center gap-4"><Button size="sm" variant="quiet" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button><span className="price">Page {page} of {d.totalPages}</span><Button size="sm" variant="quiet" disabled={page === d.totalPages} onClick={() => setPage(page + 1)}>Next</Button></div>}
                    </>
                )}
            </Loaded>
        </>
    );
};

export default Customers;
