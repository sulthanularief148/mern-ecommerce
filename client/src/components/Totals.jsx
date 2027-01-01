import { money } from '../constant/checkout';

const Line = ({ label, value, good }) => (
    <div className="flex justify-between gap-4 py-1.5"><dt className="text-muted">{label}</dt><dd className={`price ${good ? 'font-semibold text-leaf-700' : ''}`}>{value}</dd></div>
);

const Totals = ({ totals, coupon }) => (
    <dl>
        <Line label="Items" value={money(totals.subtotal)} />
        {totals.discountAmount > 0 && <Line label={`Coupon ${coupon || ''}`} value={`- ${money(totals.discountAmount)}`} good />}
        <Line label="Delivery" value={totals.shippingFee === 0 ? 'Free' : money(totals.shippingFee)} good={totals.shippingFee === 0} />
        <Line label="Tax" value={money(totals.taxAmount)} />
        {totals.pointsDiscount > 0 && <Line label="Points" value={`- ${money(totals.pointsDiscount)}`} good />}
        <div className="mt-2 flex justify-between gap-4 border-t border-line pt-3 text-lg font-bold"><dt>Total</dt><dd className="price">{money(totals.total)}</dd></div>
    </dl>
);

export default Totals;
