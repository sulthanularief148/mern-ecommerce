import Icon from './Icon';

// A table on computers, a list of cards on phones. `card` draws one phone
// row; `columns` are { title, render, align }.
const Table = ({ rows, columns, card, onOpen, empty }) => {
    if (!rows.length) return empty || null;
    return (
        <>
            <ul className="-mx-4 divide-y divide-line border-y border-line bg-white md:hidden">
                {rows.map((row) => (
                    <li key={row.id}>
                        {onOpen
                            ? <button type="button" onClick={() => onOpen(row)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-cloth"><span className="min-w-0 flex-1">{card(row)}</span><Icon name="next" className="h-4 w-4 text-muted" /></button>
                            : <div className="px-4 py-3.5">{card(row)}</div>}
                    </li>
                ))}
            </ul>
            <div className="hidden overflow-x-auto rounded-lg border border-line bg-white md:block">
                <table className="w-full text-left">
                    <thead><tr className="border-b border-line bg-cloth text-[15px]">{columns.map((c, i) => <th key={c.title || i} scope="col" className={`px-4 py-3 font-semibold ${c.align === 'right' ? 'text-right' : ''}`}>{c.title}</th>)}</tr></thead>
                    <tbody>
                        {rows.map((row) => (
                            <tr key={row.id} onClick={onOpen ? () => onOpen(row) : undefined} className={`border-b border-line last:border-0 ${onOpen ? 'cursor-pointer hover:bg-cloth' : ''}`}>
                                {columns.map((c, i) => <td key={c.title || i} className={`px-4 py-3 ${c.align === 'right' ? 'price text-right' : ''}`}>{i === 0 && onOpen ? <button type="button" className="text-left">{c.render(row)}</button> : c.render(row)}</td>)}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
};

export default Table;
