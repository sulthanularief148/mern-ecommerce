import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Slide, ToastContainer } from 'react-toastify';
import './index.css';
import App from './App.jsx';

async function start() {
    /* global __DEMO__ */
    if (__DEMO__) {
        const { installDemo, showPhones } = await import('./demo/index.js');
        if (showPhones()) return;
        installDemo();
    }
    createRoot(document.getElementById('root')).render(
        <BrowserRouter>
            <App />
            <ToastContainer position="bottom-center" autoClose={2800} hideProgressBar closeButton={false} theme="dark" transition={Slide} limit={2} draggable={false} />
        </BrowserRouter>
    );
}

start();
