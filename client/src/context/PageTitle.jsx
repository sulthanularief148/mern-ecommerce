 
import { createContext, useContext, useEffect, useState } from 'react';
import { useShop } from './ShopContext';

const TitleContext = createContext(['', () => {}]);

export const PageTitleProvider = ({ children }) => (
    <TitleContext.Provider value={useState('')}>{children}</TitleContext.Provider>
);

// The title shown in the phone's top bar.
export const useCurrentTitle = () => useContext(TitleContext)[0];

// Each page calls this with its name. It fills the top bar and the browser tab.
export function usePageTitle(title) {
    const [, setTitle] = useContext(TitleContext);
    const { store } = useShop();
    useEffect(() => {
        setTitle(title || '');
        document.title = title ? `${title} | ${store.name}` : `${store.name}: clothes for men, women and kids`;
    }, [title, setTitle, store.name]);
}
