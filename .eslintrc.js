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
    // Prevent direct HTTP imports in apps and dashboards
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: ['axios', '*/axios'],
            message:
              'Direct axios import is not allowed in apps/* or dashboards/*. Use @bthwani/api-clients instead.',
          },
        ],
        paths: [
          {
            name: 'axios',
            message:
              'Direct axios import is not allowed in apps/* or dashboards/*. Use @bthwani/api-clients instead.',
          },
        ],
      },
    ],
  },
  overrides: [
    // Apply stricter rules for apps and dashboards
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
                  'Direct axios import is not allowed. Use @bthwani/api-clients for API calls.',
              },
            ],
            paths: [
              {
                name: 'axios',
                message:
                  'Direct axios import is not allowed. Use @bthwani/api-clients for API calls.',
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
              'Direct fetch() calls are not allowed. Use @bthwani/api-clients for API calls.',
          },
        ],
      },
    },
  ],
};
