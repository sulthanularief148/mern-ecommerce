// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
    expoConfig,
    { ignores: ['dist/*', 'android/*', 'ios/*'] },
    {
        rules: {
            // Screens load their data when they open (useEffect + fetch).
            // This newer rule flags that common pattern, so it is turned off.
            'react-hooks/set-state-in-effect': 'off',
        },
    },
]);
