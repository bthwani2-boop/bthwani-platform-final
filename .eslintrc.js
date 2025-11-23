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
    // قواعد عامة على مستوى المشروع كله
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/no-unused-vars': [
      'warn',
      {
        varsIgnorePattern: '^_',
        argsIgnorePattern: '^_',
      },
    ],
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
    // إطفاء no-restricted-imports عن axios مؤقتًا في client للطرفين
    {
      files: [
        'apps/app-user/src/services/api/client.ts',
        'apps/app-partner/src/services/api/client.ts',
      ],
      rules: {
        'no-restricted-imports': 'off',
      },
    },
    // تعريف jest حتى لا يظهر no-undef في jest.setup.js
    {
      files: ['apps/app-user/jest.setup.js'],
      env: {
        jest: true,
      },
      globals: {
        jest: 'readonly',
      },
      rules: {
        'no-undef': 'off',
      },
    },
    // no-useless-escape في all-exceptions.filter.ts → تحذير فقط
    {
      files: ['src/core/filters/all-exceptions.filter.ts'],
      rules: {
        'no-useless-escape': 'warn',
      },
    },
    // إطفاء قواعد التحذيرات مؤقتاً لصمت تام
    {
      files: ['**/*.{ts,tsx,js,jsx}'],
      rules: {
        // إطفاء unused vars مؤقتًا
        '@typescript-eslint/no-unused-vars': 'off',
        // إطفاء any مؤقتًا
        '@typescript-eslint/no-explicit-any': 'off',
        // إطفاء no-useless-escape مؤقتًا
        'no-useless-escape': 'off',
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
    // السماح مؤقتًا باستخدام axios داخل ملفات الـ client فقط
    {
      files: [
        'apps/app-user/src/services/api/client.ts',
        'libs/shared/api-clients/src/placeholder-client.ts',
      ],
      rules: {
        'no-restricted-imports': 'off',
      },
    },
  ],
};

