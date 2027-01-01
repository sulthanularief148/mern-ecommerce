import { ORDER_STATUS } from '../constant/store';
import { shortDate } from '../lib/dates';
import Icon from './Icon';

const STEPS = ['ORDER_PLACED', 'PACKING', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'];

const TONE = { DELIVERED: 'bg-leaf-50 text-leaf-700', CANCELLED: 'bg-madder-50 text-madder-700' };

export const StatusTag = ({ status }) => <span className={`inline-block whitespace-nowrap rounded px-2.5 py-1 text-sm font-semibold ${TONE[status] || 'bg-indigo-50 text-indigo-600'}`}>{ORDER_STATUS[status] || status}</span>;

const OrderTracker = ({ order }) => {
    if (order.status === 'CANCELLED') {
        return <div className="rounded-swatch bg-madder-50 p-4"><p className="font-semibold text-madder-700">This order was cancelled</p>{order.cancelReason && <p className="mt-1">{order.cancelReason}</p>}</div>;
    }
    const at = STEPS.indexOf(order.status);
    return (
        <ol>
            {STEPS.map((step, i) => {
                const done = i < at || order.status === 'DELIVERED';
                const now = i === at && !done;
                return (
                    <li key={step} aria-current={now ? 'step' : undefined} className="relative flex gap-4 pb-6 last:pb-0">
                        {i < STEPS.length - 1 && <span className={`absolute left-[13px] top-7 h-[calc(100%-1.75rem)] w-0.5 ${i < at ? 'bg-leaf-600' : 'bg-line'}`} />}
                        <span className={`relative grid h-7 w-7 shrink-0 place-items-center rounded-full ${done ? 'bg-leaf-600 text-white' : now ? 'bg-indigo-600 text-white ring-4 ring-indigo-100' : 'border-2 border-line bg-white'}`}>{done ? <Icon name="check" className="h-4 w-4" /> : now ? <span className="h-2 w-2 rounded-full bg-white" /> : null}</span>
                        <span className={`pt-0.5 ${now ? 'font-semibold' : done ? '' : 'text-muted'}`}>{ORDER_STATUS[step]}
                            {step === 'ORDER_PLACED' && <span className="block text-sm font-normal text-muted">{shortDate(order.createdAt)}</span>}
                            {step === 'DELIVERED' && order.deliveredAt && <span className="block text-sm font-normal text-muted">{shortDate(order.deliveredAt)}</span>}
                        </span>
                    </li>
                );
            })}
        </ol>
    );
};

export default OrderTracker;
