// The look of the app: the same colours and letters as the web store
// (client/tailwind.config.js).
export const colors = {
    indigo: '#262C7C', // buttons, links, anything you can tap
    indigoSoft: '#EEF0FA',
    madder: '#D8383F', // sale prices and warnings
    madderDark: '#B4262D',
    madderSoft: '#FCEDEE',
    turmeric: '#F6B42C', // highlights and stars
    turmericSoft: '#FFF6E3',
    leaf: '#0E7453', // done, free, in stock
    leafSoft: '#E5F4EE',
    ink: '#171A3D', // text
    muted: '#5C6080', // quieter text
    line: '#E3E5F0',
    cloth: '#F4F5FA', // light panels and photo backgrounds
    white: '#FFFFFF',
};

// The font files are in assets/fonts and are put into the app by the
// "expo-font" part of app.json. Each thickness is its own font, so use these
// names and never "fontWeight".
export const fonts = {
    regular: 'AnekLatin-Regular',
    medium: 'AnekLatin-Medium',
    semi: 'AnekLatin-SemiBold',
    bold: 'AnekLatin-Bold',
    display: 'AnekLatin-Display', // wide letters, for big headings
};

export const radius = { photo: 4, button: 10, sheet: 20 };
