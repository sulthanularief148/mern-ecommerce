import { useState } from 'react';
import { toast } from 'react-toastify';
import { useShop } from '../context/ShopContext';
import { usePageTitle } from '../context/PageTitle';
import { useLoad } from '../lib/useLoad';
import { useSignedIn } from '../lib/useSignedIn';
import { handleAxiosError } from '../../utils/handleAxiosError';
import { createAddress, deleteAddress, fetchAddresses, updateAddress } from '../services/addressApi';
import AddressForm from '../components/AddressForm';
import AddressText from '../components/AddressText';
import { RowsSkeleton } from '../components/Skeletons';
import { Button, Empty, ErrorState, Sheet } from '../components/ui';

const Addresses = () => {
    usePageTitle('Addresses');
    const ready = useSignedIn();
    const { user } = useShop();
    const { data: addresses, error, reload } = useLoad(fetchAddresses, ready);
    const [editing, setEditing] = useState(null);
    const [removing, setRemoving] = useState(null);

    if (error) return <ErrorState message={error} onRetry={reload} />;
    if (!addresses) return <div className="page pt-6"><RowsSkeleton count={2} /></div>;

    const run = async (action, done) => {
        try {
            await action();
            toast.success(done);
            setEditing(null);
            setRemoving(null);
            await reload();
        } catch (err) {
            toast.error(handleAxiosError(err, "That didn't save. Please try again."));
        }
    };

    return (
        <div className="page max-w-3xl pt-5 md:pt-10">
            <h2 className="display mb-6 hidden text-4xl md:block">Addresses</h2>
            {addresses.length === 0 ? <Empty icon="pin" title="No addresses yet" action={<Button onClick={() => setEditing({})}>Add an address</Button>}>Save one now and checkout takes a few taps.</Empty> : (
                <>
                    <ul className="divide-y divide-line">
                        {addresses.map((a) => (
                            <li key={a.id} className="py-5 first:pt-0">
                                <p className="mb-1 flex items-center gap-2 text-sm font-medium text-indigo-600">{a.label}{a.isDefault && <span className="rounded bg-indigo-50 px-2 py-0.5">Default</span>}</p>
                                <AddressText address={a} />
                                <div className="mt-2 flex gap-5 font-semibold text-indigo-600">
                                    <button type="button" className="py-2" onClick={() => setEditing(a)}>Edit</button>
                                    {!a.isDefault && <button type="button" className="py-2" onClick={() => run(() => updateAddress(a.id, { isDefault: true }), 'Default address changed')}>Make default</button>}
                                    <button type="button" className="py-2 text-madder-600" onClick={() => setRemoving(a)}>Delete</button>
                                </div>
                            </li>
                        ))}
                    </ul>
                    <Button variant="secondary" className="mt-4 w-full md:w-auto" onClick={() => setEditing({})}>Add another address</Button>
                </>
            )}
            <Sheet open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.id ? 'Edit address' : 'New address'}>
                {editing && <AddressForm key={editing.id || 'new'} initial={editing.id ? editing : undefined} name={user.name} onSave={(form) => run(() => (editing.id ? updateAddress(editing.id, form) : createAddress(form)), 'Address saved')} />}
            </Sheet>
            <Sheet open={Boolean(removing)} onClose={() => setRemoving(null)} title="Delete this address?" footer={<div className="flex gap-3"><Button variant="quiet" className="flex-1" onClick={() => setRemoving(null)}>Keep it</Button><Button variant="danger" className="flex-1" onClick={() => run(() => deleteAddress(removing.id), 'Address deleted')}>Delete</Button></div>}>
                {removing && <AddressText address={removing} />}
            </Sheet>
        </div>
    );
};

export default Addresses;
