 
import { createContext, useCallback, useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useShop } from '../context/ShopContext';
import { ProductPhoto } from './ProductCard';
import { Button, Price, Quantity, Sheet } from './ui';

const AddSheetContext = createContext(() => {});

// Opens the "choose a size" panel for a product, from any card.
export const useAddSheet = () => useContext(AddSheetContext);

export const SizePicker = ({ sizes = [], value, onChange, error }) => (
    <div>
        <div role="radiogroup" aria-label="Size" className="flex flex-wrap gap-2">
            {sizes.map((size) => (
                <button
                    key={size} type="button" role="radio" aria-checked={value === size} onClick={() => onChange(size)}
                    className={`min-h-12 min-w-12 rounded-lg border px-3.5 font-semibold transition-colors ${value === size ? 'border-indigo-600 bg-indigo-600 text-white' : `bg-white hover:border-indigo-400 ${error ? 'border-madder-500' : 'border-line'}`}`}
                >{size}</button>
            ))}
        </div>
        {error && <p role="alert" className="mt-2 text-sm font-medium text-madder-600">Choose a size first</p>}
    </div>
);

const AddPanel = ({ product, onDone }) => {
    const { addToCart } = useShop();
    const navigate = useNavigate();
    const [size, setSize] = useState(product.sizes?.length === 1 ? product.sizes[0] : '');
    const [quantity, setQuantity] = useState(1);
    const [missing, setMissing] = useState(false);
    const [busy, setBusy] = useState(false);

    const add = async () => {
        if (!size) { setMissing(true); return; }
        setBusy(true);
        const added = await addToCart(product, size, quantity);
        setBusy(false);
        if (!added) return;
        onDone();
        toast.success('Added to your bag. Tap to open it', { onClick: () => navigate('/cart') });
    };

    return (
        <div>
            <div className="flex gap-4">
                <div className="h-28 w-[90px] shrink-0 overflow-hidden rounded-swatch bg-cloth"><ProductPhoto product={product} /></div>
                <div className="min-w-0 pt-1">
                    <p className="line-clamp-2 font-medium">{product.name}</p>
                    <div className="mt-1"><Price product={product} /></div>
                    <Link to={`/product/${product.id}`} onClick={onDone} className="mt-2 inline-block text-[15px] font-semibold text-indigo-600 underline underline-offset-4">See full details</Link>
                </div>
            </div>
            <p className="mb-2 mt-5 font-medium">Size</p>
            <SizePicker sizes={product.sizes} value={size} onChange={(s) => { setSize(s); setMissing(false); }} error={missing} />
            <div className="mt-6 flex gap-3">
                <Quantity value={quantity} onChange={setQuantity} max={Math.max(1, product.stock ?? 99)} />
                <Button onClick={add} busy={busy} className="flex-1">Add to bag</Button>
            </div>
        </div>
    );
};

export const AddSheetProvider = ({ children }) => {
    const [product, setProduct] = useState(null);
    const close = useCallback(() => setProduct(null), []);
    return (
        <AddSheetContext.Provider value={setProduct}>
            {children}
            <Sheet open={Boolean(product)} onClose={close} title="Choose a size">
                {product && <AddPanel key={product.id} product={product} onDone={close} />}
            </Sheet>
        </AddSheetContext.Provider>
    );
};
