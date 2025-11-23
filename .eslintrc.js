module.exports = {
  parser: '@typescript-eslint/parser',
  parserOptions: {
    project: 'tsconfig.eslint.json',
    tsconfigRootDir: __dirname,
    sourceType: 'module',
  },
  plugins: ['@typescript-eslint/eslint-plugin'],
  extends: ['plugin:@typescript-eslint/recommended', 'plugin:prettier/recommended'],
  root: true,
  env: {
    node: true,
    jest: true,
  },
  ignorePatterns: ['.eslintrc.js', 'dist/**/*', 'coverage/**/*'],
  rules: {
    '@typescript-eslint/interface-name-prefix': 'off',
    '@typescript-eslint/explicit-function-return-type': 'off',
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
  },
  overrides: [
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

