/** Root ESLint config — minimal */

module.exports = {
  root: true,
  ignorePatterns: ['dist', 'coverage', 'node_modules'],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    sourceType: 'module',
    ecmaVersion: 2020,
    ecmaFeatures: {
      jsx: true,
    },
  },
  env: {
    es2020: true,
    node: true,
    browser: true,
  },
  plugins: ['@typescript-eslint'],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
  ],
  rules: {
    // نطفئ الاندماج مع Prettier بالكامل
    'prettier/prettier': 'off',
  },
  overrides: [
    // metro.config.js files - allow require()
    {
      files: ['**/metro.config.js'],
      rules: {
        '@typescript-eslint/no-var-requires': 'off',
      },
    },
    // موبايل APPS: أخف قواعد مؤقتًا
    {
      files: ['apps/app-user/src/**/*.{ts,tsx}', 'apps/app-captain/src/**/*.{ts,tsx}', 'apps/app-partner/src/**/*.{ts,tsx}', 'apps/app-field/src/**/*.{ts,tsx}'],
      rules: {
        '@typescript-eslint/no-explicit-any': 'off',
        '@typescript-eslint/no-unused-vars': [
          'warn',
          {
            argsIgnorePattern: '^_',
            varsIgnorePattern: '^_',
          },
        ],
      },
    },
    // التستات (e2e, unit)
    {
      files: ['test/**/*.{ts,tsx}', 'apps/**/__tests__/**/*.{ts,tsx}', '**/*.spec.ts', '**/*.test.ts'],
      rules: {
        '@typescript-eslint/no-explicit-any': 'off',
        '@typescript-eslint/no-unused-vars': 'off',
      },
    },
    // Apply strict HTTP guard to apps, dashboards, and public web bundles
    {
      files: ['apps/**/*.{ts,tsx}', 'dashboards/**/*.{ts,tsx}', 'web/**/*.{ts,tsx}'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: ['axios', '*/axios'],
                message:
                  'Direct axios import is not allowed. Use @bthwani/api-clients or approved HTTP wrappers instead.',
              },
            ],
            paths: [
              {
                name: 'axios',
                message:
                  'Direct axios import is not allowed. Use @bthwani/api-clients or approved HTTP wrappers instead.',
              },
            ],
          },
        ],
        'no-restricted-syntax': [
          'error',
          {
            selector:
              "CallExpression[callee.name='fetch'][arguments.length>=1]",
            message:
              'Direct fetch() calls are not allowed in apps/dashboards/web bundles; use shared HTTP wrappers instead.',
          },
        ],
      },
    },
    // Allow HTTP helpers in shared libs
    {
      files: [
        'libs/shared/http-core/**/*.{ts,tsx}',
        'libs/shared/api-clients/**/*.{ts,tsx}',
      ],
      rules: {
        'no-restricted-imports': 'off',
        'no-restricted-syntax': 'off',
      },
    },
  ],
};

