# Error Catalog - Website (bthwani.com)

## Overview
This document catalogs all error codes, messages, and handling strategies for the marketing website.

## Error Categories

### 1. Client Errors (4xx)

#### 400 - Bad Request
- **Code**: `ERR_400_BAD_REQUEST`
- **Message (AR)**: "طلب غير صالح"
- **Message (EN)**: "Bad Request"
- **Handling**: Show user-friendly message, suggest checking input

#### 404 - Not Found
- **Code**: `ERR_404_NOT_FOUND`
- **Message (AR)**: "الصفحة غير موجودة"
- **Message (EN)**: "Page Not Found"
- **Handling**: Show 404 page with navigation links

#### 410 - Gone
- **Code**: `ERR_410_GONE`
- **Message (AR)**: "هذه الصفحة لم تعد متاحة"
- **Message (EN)**: "This page is no longer available"
- **Handling**: Redirect to home or show archived content notice

### 2. Server Errors (5xx)

#### 500 - Internal Server Error
- **Code**: `ERR_500_INTERNAL_ERROR`
- **Message (AR)**: "حدث خطأ في الخادم"
- **Message (EN)**: "Internal Server Error"
- **Handling**: Show generic error page, log error for monitoring

#### 503 - Service Unavailable
- **Code**: `ERR_503_SERVICE_UNAVAILABLE`
- **Message (AR)**: "الخدمة غير متاحة مؤقتاً"
- **Message (EN)**: "Service Temporarily Unavailable"
- **Handling**: Show maintenance message, retry button

### 3. Network Errors

#### Network Timeout
- **Code**: `ERR_NETWORK_TIMEOUT`
- **Message (AR)**: "انتهت مهلة الاتصال"
- **Message (EN)**: "Connection Timeout"
- **Handling**: Show retry button, suggest checking connection

#### Network Offline
- **Code**: `ERR_NETWORK_OFFLINE`
- **Message (AR)**: "لا يوجد اتصال بالإنترنت"
- **Message (EN)**: "No Internet Connection"
- **Handling**: Show offline indicator, cache content when possible

### 4. Content Errors

#### Content Not Available
- **Code**: `ERR_CONTENT_NOT_AVAILABLE`
- **Message (AR)**: "المحتوى غير متاح"
- **Message (EN)**: "Content Not Available"
- **Handling**: Show alternative content or redirect

#### Cache Miss
- **Code**: `ERR_CACHE_MISS`
- **Message (AR)**: "جارٍ تحميل المحتوى..."
- **Message (EN)**: "Loading content..."
- **Handling**: Show loading state, fetch from source

## Error Display Components

### Error Page Template
```tsx
<ErrorPage
  code={errorCode}
  message={errorMessage}
  locale={locale}
  retryAction={retryFunction}
  homeLink="/"
/>
```

### Error Banner
```tsx
<ErrorBanner
  type="error" | "warning" | "info"
  message={errorMessage}
  dismissible={true}
/>
```

## Error Logging

### Client-Side Logging
- Log all errors to monitoring service (Grafana)
- Include: error code, message, user agent, URL, timestamp
- No PII in logs

### Server-Side Logging
- Log server errors with stack traces
- Include: error code, message, request ID, timestamp
- Mask sensitive data

## Error Recovery

### Automatic Recovery
- Network errors: Auto-retry with exponential backoff
- Cache errors: Fallback to source
- Timeout errors: Show retry button

### Manual Recovery
- User-initiated retry
- Refresh page
- Navigate to home

## Error Prevention

### Pre-validation
- Validate inputs before submission
- Check network status before requests
- Verify cache availability

### Graceful Degradation
- Show cached content when available
- Fallback to static content
- Progressive enhancement

