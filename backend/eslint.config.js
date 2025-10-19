const nodePlugin = require('eslint-plugin-node');
const prettierPlugin = require('eslint-plugin-prettier');
const prettierConfig = require('eslint-config-prettier');

module.exports = [
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'commonjs',
      globals: {
        __dirname: 'readonly',
        __filename: 'readonly',
        console: 'readonly',
        process: 'readonly',
        Buffer: 'readonly',
        module: 'readonly',
        require: 'readonly',
        exports: 'readonly',
        jest: 'readonly',
        describe: 'readonly',
        it: 'readonly',
        expect: 'readonly',
        beforeAll: 'readonly',
        afterAll: 'readonly',
        beforeEach: 'readonly',
        afterEach: 'readonly',
      },
    },
    plugins: {
      node: nodePlugin,
      prettier: prettierPlugin,
    },
    rules: {
      // Common rules
      'no-console': 'off', // Allow console in backend
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      'no-var': 'error',
      'prefer-const': 'warn',

      // Code style (disabled - handled by Prettier)
      // semi: ['error', 'always'],
      // quotes: ['error', 'single', { avoidEscape: true }],
      // comma-dangle: ['error', 'always-multiline'],
      // indent: ['error', 2, { SwitchCase: 1 }],
      // 'eol-last': ['error', 'always'],

      // Best practices
      eqeqeq: ['error', 'always'],
      'no-throw-literal': 'error',
      'prefer-promise-reject-errors': 'error',

      // Prettier integration
      'prettier/prettier': 'error',
    },
  },
  // Disable ESLint style rules that conflict with Prettier
  prettierConfig,
  {
    ignores: ['node_modules/**', 'coverage/**', 'dist/**', 'build/**', '*.min.js', 'uploads/**'],
  },
];
