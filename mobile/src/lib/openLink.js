import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { WEB_STORE_URL } from './config';

// Banner links are written for the web store, like "/shop?category=Men".
// Shop and product links open inside the app, anything else in a web page.
export function openLink(link) {
    if (!link) return;
    const path = link.startsWith(WEB_STORE_URL) ? link.slice(WEB_STORE_URL.length) || '/' : link;
    if (path === '/' || /^\/(shop|product|cart|orders|contact)\b/.test(path)) router.push(path);
    else if (path.startsWith('/')) WebBrowser.openBrowserAsync(`${WEB_STORE_URL}${path}`);
    else if (/^https:\/\//.test(path)) WebBrowser.openBrowserAsync(path);
}

export const openPage = (path) => WebBrowser.openBrowserAsync(`${WEB_STORE_URL}${path}`);
