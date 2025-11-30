# Domains Headers Report — BThwani Platform

**Version:** 1.0.0  
**Last Updated:** 2025-02-17  
**Status:** ACTIVE

## Overview

This document defines security headers and policies for all domains in the BThwani Platform. All headers are enforced via reverse proxy (Nginx/Cloudflare) and validated in CI/CD pipelines.

---

## Domains

### bthwani.com (Marketing Website)

**Purpose:** Public-facing marketing website

**Headers:**
```
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-{nonce}' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://api.bthwani.com; frame-ancestors 'none';
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(), microphone=(), camera=(), payment=()
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
```

**Robots:**
- `robots.txt`: `User-agent: * Allow: /`
- Meta tag: `<meta name="robots" content="index, follow">`

**Sitemap:**
- Location: `https://bthwani.com/sitemap.xml`
- Update frequency: Daily

---

### app.bthwani.com (Web App)

**Purpose:** User-facing web application

**Headers:**
```
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-{nonce}'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://api.bthwani.com wss://api.bthwani.com; frame-ancestors 'none';
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(self), microphone=(), camera=(), payment=(self)
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
```

**Robots:**
- `robots.txt`: `User-agent: * Disallow: /`
- Meta tag: `<meta name="robots" content="noindex, nofollow">`

**Sitemap:**
- Not applicable (noindex)

**Deep Links:**
- `.well-known/assetlinks.json`: Android app links
- `.well-known/apple-app-site-association`: iOS universal links

---

### admin.bthwani.com (Admin Dashboard)

**Purpose:** Administrative dashboard

**Headers:**
```
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-{nonce}'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://api.bthwani.com wss://api.bthwani.com; frame-ancestors 'none';
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: no-referrer
Permissions-Policy: geolocation=(), microphone=(), camera=(), payment=()
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
```

**Robots:**
- `robots.txt`: `User-agent: * Disallow: /`
- Meta tag: `<meta name="robots" content="noindex, nofollow">`

**Authentication:**
- Requires Step-Up authentication
- Session timeout: 15 minutes
- IP allowlist: Configurable via admin settings

---

### fin.bthwani.com (Finance Dashboard)

**Purpose:** Financial operations dashboard

**Headers:**
```
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-{nonce}'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://api.bthwani.com wss://api.bthwani.com; frame-ancestors 'none';
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: no-referrer
Permissions-Policy: geolocation=(), microphone=(), camera=(), payment=()
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
```

**Robots:**
- `robots.txt`: `User-agent: * Disallow: /`
- Meta tag: `<meta name="robots" content="noindex, nofollow">`

**Authentication:**
- Requires Step-Up + Dual-Sign for sensitive operations
- Session timeout: 10 minutes
- IP allowlist: Finance team IPs only
- Audit logging: All actions logged

---

## Header Details

### Content-Security-Policy (CSP)

**Purpose:** Prevent XSS attacks by controlling resource loading

**Implementation:**
- Nonce-based for inline scripts
- Hash-based for static scripts (fallback)
- Strict `default-src 'self'`
- Specific allowlists for external resources

**Nonce Generation:**
- Generated per request
- Included in response header and HTML
- Validated on script execution

**Monitoring:**
- CSP violation reports sent to `csp-reports@bthwani.com`
- Logged in security events table

---

### Strict-Transport-Security (HSTS)

**Purpose:** Force HTTPS connections

**Configuration:**
- `max-age=31536000` (1 year)
- `includeSubDomains`: Apply to all subdomains
- `preload`: Submit to HSTS preload list

**Validation:**
- All domains must redirect HTTP → HTTPS
- All subdomains must support HTTPS

---

### X-Content-Type-Options

**Purpose:** Prevent MIME type sniffing

**Value:** `nosniff`

**Enforcement:**
- All responses must include correct `Content-Type` header
- Browsers will not attempt to guess MIME type

---

### X-Frame-Options

**Purpose:** Prevent clickjacking attacks

**Value:** `DENY`

**Note:** Replaced by CSP `frame-ancestors` in modern browsers, but kept for compatibility

---

### X-XSS-Protection

**Purpose:** Enable browser XSS filter

**Value:** `1; mode=block`

**Note:** Legacy header, CSP is primary protection

---

### Referrer-Policy

**Purpose:** Control referrer information sent with requests

**Values:**
- `bthwani.com`: `strict-origin-when-cross-origin`
- `app.bthwani.com`: `strict-origin-when-cross-origin`
- `admin.bthwani.com`: `no-referrer`
- `fin.bthwani.com`: `no-referrer`

---

### Permissions-Policy

**Purpose:** Control browser features and APIs

**Common Restrictions:**
- `geolocation=()`: Disabled by default (enabled for app.bthwani.com)
- `microphone=()`: Disabled
- `camera=()`: Disabled
- `payment=(self)`: Enabled for app.bthwani.com and fin.bthwani.com

---

### Cross-Origin-Opener-Policy (COOP)

**Purpose:** Isolate browsing context

**Value:** `same-origin`

**Impact:**
- Prevents cross-origin window access
- Required for SharedArrayBuffer (if used)

---

### Cross-Origin-Resource-Policy (CORP)

**Purpose:** Prevent cross-origin resource loading

**Value:** `same-origin`

**Impact:**
- Resources can only be loaded by same-origin pages
- Prevents cross-site resource inclusion attacks

---

## Upload & Media Policies

### Signed URLs

**Purpose:** Secure access to uploaded media

**Implementation:**
- All media uploads generate signed URLs
- URLs expire after 1 hour (configurable)
- URLs include HMAC signature
- Validation on CDN/proxy level

**Configuration:**
- `VAR_MEDIA_SIGNED_URL_TTL_SEC`: 3600 (1 hour)
- `VAR_MEDIA_SIGNED_URL_SECRET`: Stored in Vault

---

### Upload Restrictions

**File Types:**
- Images: `jpg`, `jpeg`, `png`, `webp`, `gif`
- Documents: `pdf`, `doc`, `docx`
- Max size: 10MB per file
- Max files per request: 10

**Validation:**
- MIME type validation
- File signature validation (magic bytes)
- Virus scanning (ClamAV)

---

## Cache Policies

### Static Assets

**Headers:**
```
Cache-Control: public, max-age=31536000, immutable
```

**Assets:**
- JavaScript bundles
- CSS files
- Images (non-user-generated)
- Fonts

---

### API Responses

**Headers:**
```
Cache-Control: private, no-cache, no-store, must-revalidate
```

**Responses:**
- All API endpoints
- User-specific data
- Dynamic content

---

### HTML Pages

**Headers:**
```
Cache-Control: public, max-age=300, must-revalidate
```

**Pages:**
- Marketing pages
- Public content

---

## Validation

### CI/CD Checks

**Tool:** `scripts/validate-headers.ps1`

**Checks:**
- All required headers present
- CSP nonce generation working
- HSTS preload compatibility
- Header syntax validation

**Frequency:** On every deployment

---

### Runtime Monitoring

**Tool:** Lighthouse CI + Custom monitoring

**Checks:**
- Header presence in production
- CSP violation reports
- HSTS preload status
- Security score (Lighthouse)

**Frequency:** Continuous

---

## Related Documents

- `RUNTIME_VARS_CATALOG.csv` — Header configuration variables
- `BARS_SPEC.json` — UI components for security indicators
- `RBAC_MATRIX.csv` — Access control for admin/finance domains

