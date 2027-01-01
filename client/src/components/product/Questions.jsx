import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useShop } from '../../context/ShopContext';
import { askQuestion, fetchQuestions } from '../../services/questionApi';
import { handleAxiosError } from '../../../utils/handleAxiosError';
import { Button, Field, Sheet } from '../ui';

const Questions = ({ productId }) => {
    const { user } = useShop();
    const [items, setItems] = useState([]);
    const [open, setOpen] = useState(false);
    const [text, setText] = useState('');
    const [busy, setBusy] = useState(false);

    useEffect(() => { fetchQuestions(productId).then(setItems).catch(() => setItems([])); }, [productId]);

    const send = async () => {
        setBusy(true);
        try {
            await askQuestion(productId, text.trim());
            toast.success('Question sent. The answer will show up here');
            setOpen(false);
            setText('');
        } catch (error) {
            toast.error(handleAxiosError(error, "Your question didn't send. Please try again."));
        } finally {
            setBusy(false);
        }
    };

    return (
        <section aria-labelledby="questions">
            <div className="mb-4 flex items-center justify-between gap-4">
                <h2 id="questions" className="display text-2xl">Questions</h2>
                {user
                    ? <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>Ask a question</Button>
                    : <Button size="sm" variant="secondary" to={`/login?next=${encodeURIComponent(`/product/${productId}`)}`}>Sign in to ask</Button>}
            </div>
            {items.length === 0 ? <p className="text-muted">Not sure about the size or the cloth? Ask us here.</p> : (
                <ul className="divide-y divide-line">
                    {items.map((q) => <li key={q.id} className="py-4 first:pt-0"><p className="font-semibold">{q.question}</p><p className="mt-1">{q.answer}</p></li>)}
                </ul>
            )}
            <Sheet open={open} onClose={() => setOpen(false)} title="Ask a question" footer={<Button onClick={send} busy={busy} disabled={text.trim().length < 5} className="w-full">Send question</Button>}>
                <Field as="textarea" label="Your question" value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder="Is the cloth thick enough for winter?" />
            </Sheet>
        </section>
    );
};

export default Questions;
