# Tests - Dashboard Hub Grid

## نظرة عامة

هذا المجلد يحتوي على جميع الاختبارات لوحدة Dashboard Hub Grid.

## الهيكل

```
__tests__/
├── utils/
│   └── rbac.test.ts          # Unit tests لـ RBAC utilities
├── Sidebar.test.tsx          # Unit tests لـ Sidebar component
├── DashboardPage.test.tsx    # Unit tests لـ DashboardPage
├── integration/
│   └── SidebarIntegration.test.tsx  # Integration tests
├── setup.ts                  # Test setup و utilities
└── README.md                 # هذا الملف
```

## تشغيل الاختبارات

### جميع الاختبارات
```bash
npm test -- dashboards/_lofi/optionC
```

### Unit Tests فقط
```bash
npm test -- dashboards/_lofi/optionC/__tests__/utils
```

### Integration Tests
```bash
npm test -- dashboards/_lofi/optionC/__tests__/integration
```

### مع Coverage
```bash
npm test -- --coverage dashboards/_lofi/optionC
```

## الاختبارات المتوفرة

### 1. RBAC Utilities (`utils/rbac.test.ts`)
- ✅ `checkDashboardAccess` - فحص الوصول
- ✅ `canViewBar` - فحص عرض Bar
- ✅ `checkBarAction` - فحص Action على Bar

### 2. Sidebar Component (`Sidebar.test.tsx`)
- ✅ Rendering
- ✅ Search functionality
- ✅ Filter by access
- ✅ Pin/Unpin
- ✅ Recent tracking
- ✅ Access warnings
- ✅ Navigation

### 3. DashboardPage Component (`DashboardPage.test.tsx`)
- ✅ Rendering
- ✅ Error handling (not found)
- ✅ Access control
- ✅ Tabs switching
- ✅ Services display
- ✅ RTL support

### 4. Integration Tests (`integration/SidebarIntegration.test.tsx`)
- ✅ Full flow: search -> filter -> pin -> click
- ✅ Access filtering
- ✅ Persistence (pinned/recent)

## Coverage Goals

- **Statements:** 90%+
- **Branches:** 85%+
- **Functions:** 90%+
- **Lines:** 90%+

## Mocking

### IA_MAP.json
يتم mock `IA_MAP.json` في كل test file لتوفير بيانات تجريبية.

### next/navigation
```typescript
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
  usePathname: () => '/dashboards',
}));
```

### react-i18next
```typescript
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, defaultValue?: string) => defaultValue || key,
    i18n: { dir: () => 'ltr' },
  }),
}));
```

## Best Practices

1. **Cleanup:** استخدم `afterEach` لتنظيف localStorage و mocks
2. **Isolation:** كل test يجب أن يكون مستقلاً
3. **Descriptive Names:** استخدم أسماء وصفية للـ tests
4. **Arrange-Act-Assert:** اتبع نمط AAA
5. **Async Handling:** استخدم `waitFor` للعمليات غير المتزامنة

## Troubleshooting

### المشكلة: Tests تفشل بسبب localStorage
**الحل:** تأكد من استخدام `localStorage.clear()` في `beforeEach`

### المشكلة: Mock لا يعمل
**الحل:** تأكد من وضع `jest.mock()` قبل `import`

### المشكلة: Async tests تفشل
**الحل:** استخدم `waitFor` أو `await` بشكل صحيح

