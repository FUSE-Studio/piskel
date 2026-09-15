// ESLint flat config, ported rule for rule from the old src/js/.eslintrc
// (ESLint 10 no longer reads .eslintrc or .eslintignore). Logic rules stay in
// core; the formatting rules come from @stylistic, which is where ESLint moved
// its own formatting rules when it deprecated them.
import stylistic from '@stylistic/eslint-plugin';
import globals from 'globals';

export default [
  {
    // Third-party code, vendored as-is.
    ignores: ['src/js/**/lib/**'],
  },
  {
    files: ['src/js/**/*.js'],
    languageOptions: {
      // Piskel's sources are classic scripts (IIFEs sharing the pskl
      // namespace). Flat config parses .js as ES modules unless told
      // otherwise, which would also lint them as strict-mode code.
      sourceType: 'script',
      // The old config's `es6` environment.
      ecmaVersion: 2015,
      globals: {
        ...globals.browser,
        $: 'writable',
        jQuery: 'writable',
        pskl: 'writable',
        Events: 'writable',
        Constants: 'writable',
        console: 'writable',
        module: 'writable',
        require: 'writable',
        Q: 'writable',
        Promise: 'writable',
      },
    },
    plugins: {
      '@stylistic': stylistic,
    },
    rules: {
      'no-undef': 'error',
      'no-use-before-define': ['error', { functions: false }],
      'curly': ['error', 'all'],
      'camelcase': ['error', { properties: 'never' }],
      'no-multi-str': 'error',
      'one-var': ['error', 'never'],
      'no-with': 'error',
      'dot-notation': 'error',

      '@stylistic/operator-linebreak': ['error', 'after'],
      '@stylistic/max-len': ['error', 120],
      '@stylistic/indent': ['error', 2, { SwitchCase: 1 }],
      '@stylistic/quotes': ['error', 'single'],
      '@stylistic/no-mixed-spaces-and-tabs': 'error',
      '@stylistic/no-trailing-spaces': 'error',
      '@stylistic/space-unary-ops': ['error', { nonwords: false, overrides: {} }],
      '@stylistic/brace-style': ['error', '1tbs', { allowSingleLine: true }],
      '@stylistic/keyword-spacing': 'error',
      '@stylistic/space-infix-ops': 'error',
      '@stylistic/space-before-blocks': ['error', 'always'],
      '@stylistic/eol-last': 'error',
      '@stylistic/space-in-parens': ['error', 'never'],
      '@stylistic/no-multiple-empty-lines': 'error',
      // Replaces the old no-spaced-func, which ESLint removed.
      '@stylistic/function-call-spacing': ['error', 'never'],
      '@stylistic/semi': ['error', 'always'],
    },
  },
];
