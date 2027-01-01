/** @type {import('tailwindcss').Config} */
// The look comes from Madras cloth: deep indigo, madder red, turmeric and leaf
// green woven over white. Indigo is for actions, madder for sale prices and
// warnings, turmeric for highlights, leaf for "in stock" and "done".
export default {
    content: ['./index.html', './src/**/*.{js,jsx}'],
    theme: {
        extend: {
            colors: {
                ink: '#171A3D',
                muted: '#5C6080',
                line: '#E3E5F0',
                cloth: '#F4F5FA',
                indigo: { 50: '#EEF0FB', 100: '#DCE0F6', 200: '#B9C0EA', 400: '#6A73C4', 500: '#3B44A6', 600: '#262C7C', 700: '#1B2060', 900: '#12153F' },
                madder: { 50: '#FDEEEE', 100: '#FAD9DA', 500: '#D8383F', 600: '#B92A31', 700: '#951F26' },
                turmeric: { 50: '#FFF8E8', 100: '#FEEFC9', 400: '#F6B42C', 700: '#8A5A00' },
                leaf: { 50: '#E6F4EE', 100: '#C8E6D9', 600: '#0E7453', 700: '#0A5A40' },
            },
            fontFamily: {
                sans: ['"Anek Latin"', 'system-ui', 'sans-serif'],
            },
            borderRadius: { swatch: '3px', card: '12px', sheet: '20px' },
            boxShadow: {
                bar: '0 -1px 0 #E3E5F0',
                lift: '0 18px 40px -18px rgba(23,26,61,0.35)',
            },
            keyframes: {
                sheet: { from: { transform: 'translateY(100%)' }, to: { transform: 'translateY(0)' } },
                pop: { from: { transform: 'scale(.97)', opacity: 0 }, to: { transform: 'scale(1)', opacity: 1 } },
                sheen: { from: { backgroundPosition: '200% 0' }, to: { backgroundPosition: '-200% 0' } },
            },
            animation: {
                sheet: 'sheet .28s cubic-bezier(.2,.8,.2,1)',
                pop: 'pop .18s ease-out',
                sheen: 'sheen 1.6s linear infinite',
            },
        },
    },
    plugins: [],
};
