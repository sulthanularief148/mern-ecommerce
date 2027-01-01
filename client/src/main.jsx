import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Slide, ToastContainer } from 'react-toastify';
import 'react-toastify/ReactToastify.css';
import './index.css';
import App from './App.jsx';
import ShopContextProvider from './context/ShopContext.jsx';

async function start() {
    /* global __DEMO__ */
    if (__DEMO__) {
        const { installDemo, showPhones } = await import('./demo/index.js');
        if (showPhones()) return;
        installDemo();
    }
    createRoot(document.getElementById('root')).render(
        <BrowserRouter>
            <ShopContextProvider>
                <App />
                <ToastContainer
                    position="bottom-center" autoClose={2600} hideProgressBar closeButton={false}
                    theme="dark" transition={Slide} limit={2} draggable={false}
                />
            </ShopContextProvider>
        </BrowserRouter>
    );
}

start();
