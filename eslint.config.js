import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import globals from 'globals';

export default [
  { ignores: ['coverage/', 'dist/'] },
  js.configs.recommended,
  {
    plugins: { '@stylistic': stylistic },
    rules: {
      curly: 'error',
      'prefer-const': 'error',
      '@stylistic/indent': ['error', 2],
      '@stylistic/quotes': ['error', 'single'],
      '@stylistic/semi': ['error', 'always'],
      '@stylistic/keyword-spacing': 'error',
      '@stylistic/space-before-blocks': 'error',
      '@stylistic/space-infix-ops': 'error',
      '@stylistic/comma-spacing': 'error',
      '@stylistic/no-trailing-spaces': 'error'
    }
  },
  {
    files: ['src/**/*.js', 'scripts/*.js'],
    languageOptions: { globals: globals.node }
  },
  {
    files: ['tests/**/*.js'],
    languageOptions: { globals: { ...globals.jest, ...globals.node } }
  },
  {
    files: ['web/**/*.js'],
    languageOptions: { globals: globals.browser }
  }
];
