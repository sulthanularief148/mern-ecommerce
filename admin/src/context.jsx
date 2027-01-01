import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { handleAxiosError } from '../utils/handleAxiosError';
import { Button, Sheet } from './components/ui';

export const AdminContext = createContext(null);

// { user, logout, confirm }
export const useAdmin = () => useContext(AdminContext);

const TitleContext = createContext(['', () => {}]);

export const TitleProvider = ({ children }) => <TitleContext.Provider value={useState('')}>{children}</TitleContext.Provider>;

export const useCurrentTitle = () => useContext(TitleContext)[0];

export function usePageTitle(title) {
    const [, setTitle] = useContext(TitleContext);
    useEffect(() => {
        setTitle(title);
        document.title = `${title} | Webfarm's Wear admin`;
    }, [title, setTitle]);
}

// Asks before anything that can't be undone: if (await confirm({...})) ...
export function useConfirm() {
    const [ask, setAsk] = useState(null);
    const answer = useRef(() => {});
    const confirm = useCallback((question) => new Promise((resolve) => { answer.current = resolve; setAsk(question); }), []);
    const close = (yes) => { setAsk(null); answer.current(yes); };
    const dialog = (
        <Sheet open={Boolean(ask)} onClose={() => close(false)} title={ask?.title || ''} footer={<div className="flex gap-3"><Button variant="quiet" className="flex-1" onClick={() => close(false)}>{ask?.no || 'Cancel'}</Button><Button variant={ask?.safe ? 'primary' : 'danger'} className="flex-1" onClick={() => close(true)}>{ask?.yes || 'Delete'}</Button></div>}>
            <p>{ask?.text}</p>
        </Sheet>
    );
    return [confirm, dialog];
}

// Runs a save and reports it: returns true when it worked.
export function useAction() {
    const [busy, setBusy] = useState('');
    const run = useCallback(async (action, { done, failed = "That didn't save. Please try again.", key = 'busy' } = {}) => {
        setBusy(key);
        try {
            const result = await action();
            if (done) toast.success(typeof done === 'function' ? done(result) : done);
            return true;
        } catch (error) {
            toast.error(error?.response || error?.isAxiosError ? handleAxiosError(error, failed) : error?.message || failed);
            return false;
        } finally {
            setBusy('');
        }
    }, []);
    return [run, busy];
}
