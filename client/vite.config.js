import process from 'node:process';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// A Vercel preview shows the store with sample products kept in the browser,
// so trying a new version never touches the real database. Production builds
// leave the demo code out completely.
const demo = process.env.VITE_DEMO === '1' || process.env.VERCEL_ENV === 'preview';

export default defineConfig({
    plugins: [react()],
    define: { __DEMO__: JSON.stringify(demo) },
    build: { outDir: 'build' },
});
