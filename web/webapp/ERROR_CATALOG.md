# Error Catalog - Web App (app.bthwani.com)

## Overview
This document catalogs all error codes, messages, and handling strategies for the customer web app.

## Error Categories

### 1. Authentication Errors (401, 403)

#### 401 - Unauthorized
- **Code**: `ERR_401_UNAUTHORIZED`
- **Message (AR)**: "غير مصرح لك بالوصول"
- **Message (EN)**: "Unauthorized Access"
- **Handling**: Redirect to login, preserve return URL

#### 403 - Forbidden
- **Code**: `ERR_403_FORBIDDEN`
- **Message (AR)**: "ليس لديك صلاحية للوصول"
- **Message (EN)**: "Access Forbidden"
- **Handling**: Show access denied message, suggest contacting support

#### Session Expired
- **Code**: `ERR_SESSION_EXPIRED`
- **Message (AR)**: "انتهت صلاحية الجلسة"
- **Message (EN)**: "Session Expired"
- **Handling**: Redirect to login, show session expired message

### 2. Client Errors (4xx)

#### 400 - Bad Request
- **Code**: `ERR_400_BAD_REQUEST`
- **Message (AR)**: "طلب غير صالح"
- **Message (EN)**: "Bad Request"
- **Handling**: Show validation errors, highlight invalid fields

#### 404 - Not Found
- **Code**: `ERR_404_NOT_FOUND`
- **Message (AR)**: "الصفحة غير موجودة"
- **Message (EN)**: "Page Not Found"
- **Handling**: Show 404 page with navigation to home

#### 409 - Conflict
- **Code**: `ERR_409_CONFLICT`
- **Message (AR)**: "تعارض في البيانات"
- **Message (EN)**: "Data Conflict"
- **Handling**: Show conflict details, suggest resolution

#### 422 - Unprocessable Entity
- **Code**: `ERR_422_VALIDATION_ERROR`
- **Message (AR)**: "خطأ في التحقق من البيانات"
- **Message (EN)**: "Validation Error"
- **Handling**: Show field-level validation errors

#### 429 - Too Many Requests
- **Code**: `ERR_429_RATE_LIMIT`
- **Message (AR)**: "تم تجاوز الحد المسموح"
- **Message (EN)**: "Rate Limit Exceeded"
- **Handling**: Show retry after time, disable action temporarily

### 3. Server Errors (5xx)

#### 500 - Internal Server Error
- **Code**: `ERR_500_INTERNAL_ERROR`
- **Message (AR)**: "حدث خطأ في الخادم"
- **Message (EN)**: "Internal Server Error"
- **Handling**: Show generic error, log for monitoring, offer support contact

#### 502 - Bad Gateway
- **Code**: `ERR_502_BAD_GATEWAY`
- **Message (AR)**: "خطأ في الاتصال بالخادم"
- **Message (EN)**: "Bad Gateway"
- **Handling**: Show retry button, suggest checking connection

#### 503 - Service Unavailable
- **Code**: `ERR_503_SERVICE_UNAVAILABLE`
- **Message (AR)**: "الخدمة غير متاحة مؤقتاً"
- **Message (EN)**: "Service Temporarily Unavailable"
- **Handling**: Show maintenance message, estimated downtime

### 4. API-Specific Errors

#### Idempotency Key Missing
- **Code**: `ERR_IDEMPOTENCY_KEY_MISSING`
- **Message (AR)**: "مفتاح Idempotency مفقود"
- **Message (EN)**: "Idempotency Key Missing"
- **Handling**: Auto-generate and retry request

#### Idempotency Key Invalid
- **Code**: `ERR_IDEMPOTENCY_KEY_INVALID`
- **Message (AR)**: "مفتاح Idempotency غير صالح"
- **Message (EN)**: "Invalid Idempotency Key"
- **Handling**: Generate new key and retry

#### CSRF Token Missing
- **Code**: `ERR_CSRF_TOKEN_MISSING`
- **Message (AR)**: "رمز CSRF مفقود"
- **Message (EN)**: "CSRF Token Missing"
- **Handling**: Refresh token and retry

#### CSRF Token Invalid
- **Code**: `ERR_CSRF_TOKEN_INVALID`
- **Message (AR)**: "رمز CSRF غير صالح"
- **Message (EN)**: "Invalid CSRF Token"
- **Handling**: Refresh token and retry

### 5. Service-Specific Errors

#### DSH Service Errors
- **Code**: `ERR_DSH_*`
- **Examples**:
  - `ERR_DSH_ORDER_NOT_FOUND`: Order not found
  - `ERR_DSH_QUOTE_EXPIRED`: Quote expired
  - `ERR_DSH_PAYMENT_FAILED`: Payment failed

#### WLT Service Errors
- **Code**: `ERR_WLT_*`
- **Examples**:
  - `ERR_WLT_INSUFFICIENT_BALANCE`: Insufficient balance
  - `ERR_WLT_TRANSACTION_FAILED`: Transaction failed
  - `ERR_WLT_STEPUP_REQUIRED`: Step-up authentication required

### 6. Network Errors

#### Network Timeout
- **Code**: `ERR_NETWORK_TIMEOUT`
- **Message (AR)**: "انتهت مهلة الاتصال"
- **Message (EN)**: "Connection Timeout"
- **Handling**: Show retry button with exponential backoff

#### Network Offline
- **Code**: `ERR_NETWORK_OFFLINE`
- **Message (AR)**: "لا يوجد اتصال بالإنترنت"
- **Message (EN)**: "No Internet Connection"
- **Handling**: Show offline indicator, enable offline mode

#### CORS Error
- **Code**: `ERR_CORS_ERROR`
- **Message (AR)**: "خطأ في CORS"
- **Message (EN)**: "CORS Error"
- **Handling**: Log error, contact support

## Error Display Components

### Error Modal
```tsx
<ErrorModal
  code={errorCode}
  message={errorMessage}
  locale={locale}
  retryAction={retryFunction}
  dismissAction={dismissFunction}
/>
```

### Error Toast
```tsx
<ErrorToast
  type="error" | "warning" | "info"
  message={errorMessage}
  duration={5000}
  dismissible={true}
/>
```

### Inline Error
```tsx
<InlineError
  field={fieldName}
  message={errorMessage}
  locale={locale}
/>
```

## Error Logging

### Client-Side Logging
- Log all errors to monitoring service
- Include: error code, message, user ID (hashed), URL, timestamp
- No PII in logs

### Server-Side Logging
- Log server errors with stack traces
- Include: error code, message, request ID, user ID (hashed), timestamp
- Mask sensitive data (PII, tokens)

## Error Recovery

### Automatic Recovery
- Network errors: Auto-retry with exponential backoff (max 3 attempts)
- Idempotency errors: Auto-generate new key and retry
- CSRF errors: Auto-refresh token and retry
- Session expired: Auto-redirect to login

### Manual Recovery
- User-initiated retry
- Refresh page
- Clear cache and retry
- Contact support

## Error Prevention

### Pre-validation
- Validate inputs before API calls
- Check authentication status
- Verify network connectivity
- Validate idempotency keys

### Graceful Degradation
- Show cached data when available
- Enable offline mode for critical features
- Progressive enhancement

