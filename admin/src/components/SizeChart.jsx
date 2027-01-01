import { useState } from 'react';
import Icon from './Icon';
import { Button } from './ui';

// The store shows this table on the product page: one row per size, the
// columns can be renamed. Saved as [{ Size: 'S', Chest: '38 in' }, ...].
const SizeChart = ({ value, onChange, sizes }) => {
    const [columns, setColumns] = useState(value?.length ? Object.keys(value[0]) : ['Size', 'Chest', 'Length']);
    const [rows, setRows] = useState(value?.length ? value.map((r) => Object.values(r)) : []);

    const save = (nextColumns, nextRows) => {
        setColumns(nextColumns);
        setRows(nextRows);
        const names = nextColumns.map((c, i) => c.trim() || `Column ${i + 1}`);
        onChange(nextRows.length ? nextRows.map((row) => Object.fromEntries(names.map((c, i) => [c, row[i] || '']))) : null);
    };

    if (!rows.length) return <div><p className="text-muted">Shoppers return less when they can check measurements.</p><Button size="sm" variant="secondary" className="mt-3" onClick={() => save(columns, (sizes.length ? sizes : ['S', 'M', 'L']).map((s) => [s, ...columns.slice(1).map(() => '')]))}>Add a size chart</Button></div>;

    const cell = 'h-11 w-full min-w-[84px] rounded border border-line px-2.5 outline-none focus:border-indigo-500';
    return (
        <div>
            <div className="-mx-4 overflow-x-auto px-4">
                <table>
                    <thead><tr>{columns.map((c, i) => <th key={i} className="p-0.5"><input aria-label={`Column ${i + 1} name`} value={c} onChange={(e) => save(columns.map((x, n) => (n === i ? e.target.value : x)), rows)} className={`${cell} bg-cloth font-semibold`} /></th>)}<th /></tr></thead>
                    <tbody>{rows.map((row, r) => <tr key={r}>{columns.map((c, i) => <td key={i} className="p-0.5"><input aria-label={`${c}, row ${r + 1}`} value={row[i] || ''} onChange={(e) => save(columns, rows.map((x, n) => (n === r ? columns.map((_, k) => (k === i ? e.target.value : x[k] || '')) : x)))} className={cell} /></td>)}<td><button type="button" aria-label={`Remove row ${r + 1}`} onClick={() => save(columns, rows.filter((_, n) => n !== r))} className="grid h-10 w-10 place-items-center text-muted"><Icon name="trash" className="h-5 w-5" /></button></td></tr>)}</tbody>
                </table>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant="quiet" onClick={() => save(columns, [...rows, columns.map(() => '')])}>Add row</Button>
                {columns.length < 6 && <Button size="sm" variant="quiet" onClick={() => save([...columns, 'Waist'], rows.map((r) => [...r, '']))}>Add column</Button>}
                {columns.length > 2 && <Button size="sm" variant="quiet" onClick={() => save(columns.slice(0, -1), rows.map((r) => r.slice(0, columns.length - 1)))}>Remove last column</Button>}
                <Button size="sm" variant="quiet" onClick={() => save(columns, [])}>Remove chart</Button>
            </div>
        </div>
    );
};

export default SizeChart;
