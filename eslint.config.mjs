// Accessibility rules for JSX. They read the code, so they run in the editor and before any browser starts.
import jsxA11y from 'eslint-plugin-jsx-a11y';

export default [
  {
    files: ['examples/react/**/*.jsx'],
    ...jsxA11y.flatConfigs.recommended,
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
  },
];
