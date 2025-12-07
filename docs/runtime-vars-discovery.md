# Runtime Variables Discovery
## اكتشاف جميع Runtime Variables المطلوبة

**التاريخ:** 2025-12-07  
**المصدر:** Code scan في `services/srv-mrf/src/` و `web/website/src/`

---

## 🔍 MRF Runtime Variables

### من `services/srv-mrf/src/config/mrf.config.ts`

| Variable | Type | Default | Required | Description |
|----------|------|---------|----------|-------------|
| `VAR_MRF_MATCH_THRESHOLD` | number | 0.6 | No | عتبة التشابه المطلوبة للمطابقة (0.0-1.0) |
| `VAR_MRF_MAX_MATCH_AGE_DAYS` | number | 90 | No | الحد الأقصى لعمر التقارير للمطابقة (بالأيام) |
| `VAR_MRF_MAX_MATCH_CANDIDATES` | number | 50 | No | الحد الأقصى لعدد المرشحين للمطابقة |
| `VAR_MRF_REPORT_EXPIRY_DAYS` | number | 90 | No | عدد أيام انتهاء صلاحية التقرير |
| `VAR_MRF_CHAT_ENCRYPTION_KEY` | string | '' | **Yes** | مفتاح التشفير للدردشة (64 hex characters) |
| `VAR_MRF_CHAT_RETENTION_DAYS` | number | 30 | No | عدد أيام الاحتفاظ برسائل الدردشة |

**Total:** 6 variables

### من `services/srv-mrf/src/app.module.ts`

| Variable | Type | Default | Required | Description |
|----------|------|---------|----------|-------------|
| `DB_NAME` | string | 'mrf_dev' | No | Database name |
| `DB_HOST` | string | 'localhost' | No | Database host |
| `DB_PORT` | number | 5432 | No | Database port |
| `DB_USER` | string | 'postgres' | No | Database user |
| `DB_PASSWORD` | string | 'password' | **Yes** | Database password |

**Total:** 5 variables

**MRF Total:** 11 variables (1 missing: VAR_MRF_CHAT_ENCRYPTION_KEY)

---

## 🔍 WEBSITE Runtime Variables

### من `web/website/src/` (Next.js)

| Variable | Type | Default | Required | Description |
|----------|------|---------|----------|-------------|
| `NEXT_PUBLIC_SITE_URL` | string | 'https://bthwani.com' | No | Site base URL |
| `NEXT_PUBLIC_PLAUSIBLE_SCRIPT_URL` | string | undefined | No | Plausible analytics script URL |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | string | undefined | No | Plausible analytics domain |
| `NEXT_PHASE` | string | undefined | No | Next.js build phase |
| `STATIC_EXPORT` | string | undefined | No | Static export flag |

**Total:** 5 variables

### من `runtime/RUNTIME_VARS_CATALOG.csv` (WEBSITE vars)

وجدت **VAR_WEBSITE_*** variables في CSV لكن لم أجد استخدامها في الكود:
- VAR_WEBSITE_ACCESSIBILITY_AUDIT_ENABLED
- VAR_WEBSITE_ANALYTICS_ENABLED
- VAR_WEBSITE_ANALYTICS_DATA_RETENTION_DAYS
- VAR_WEBSITE_BACKUP_FREQUENCY_HOURS
- VAR_WEBSITE_BACKUP_RETENTION_COUNT
- VAR_WEBSITE_BLOG_POSTS_PER_PAGE
- VAR_WEBSITE_CACHE_DURATION_SECONDS
- VAR_WEBSITE_CDN_CACHE_DURATION
- VAR_WEBSITE_COMING_SOON_ENABLED
- VAR_WEBSITE_CONTACT_FORM_RATE_LIMIT
- VAR_WEBSITE_CONTENT_VERSIONING_ENABLED
- VAR_WEBSITE_ERROR_PAGE_CACHE_DURATION
- VAR_WEBSITE_IMAGE_COMPRESSION_QUALITY
- VAR_WEBSITE_INQUIRIES_RETENTION_DAYS
- VAR_WEBSITE_MAINTENANCE_MODE_ENABLED
- VAR_WEBSITE_NEWSLETTER_MAX_SUBSCRIBERS
- VAR_WEBSITE_NEWSLETTER_UNSUBSCRIBE_TOKEN_EXPIRY
- VAR_WEBSITE_NEWS_RETENTION_DAYS
- VAR_WEBSITE_PERFORMANCE_MONITORING_ENABLED
- VAR_WEBSITE_REDIRECT_MAX_CHAIN_LENGTH
- VAR_WEBSITE_ROBOTS_TXT_DISALLOW_ALL
- VAR_WEBSITE_SEARCH_RESULTS_LIMIT
- VAR_WEBSITE_SECURITY_HEADERS_STRICT
- VAR_WEBSITE_SEO_DESCRIPTION_MAX_LENGTH
- VAR_WEBSITE_SEO_TITLE_MAX_LENGTH
- VAR_WEBSITE_SITEMAP_UPDATE_FREQUENCY
- VAR_WEBSITE_TESTIMONIALS_MAX_COUNT

**Total:** 26 variables في CSV

**WEBSITE Total:** 5 variables مستخدمة في الكود + 26 في CSV = **31 variables**

**Missing:** 26 variables من CSV غير مستخدمة في الكود (قد تكون مخططة للمستقبل)

---

## 📊 الملخص

### MRF
- **المستخدمة في الكود:** 11 variables
- **المفقودة:** 1 (VAR_MRF_CHAT_ENCRYPTION_KEY - required)
- **في CSV:** موجودة (8 variables)

### WEBSITE
- **المستخدمة في الكود:** 5 variables (NEXT_PUBLIC_*)
- **في CSV:** 26 variables (VAR_WEBSITE_*)
- **المفقودة:** 26 variables من CSV غير مستخدمة في الكود

---

## ✅ التوصيات

1. **MRF:** إضافة `VAR_MRF_CHAT_ENCRYPTION_KEY` إلى RUNTIME_VARS_CATALOG.csv
2. **WEBSITE:** إضافة `NEXT_PUBLIC_*` variables إلى RUNTIME_VARS_CATALOG.csv (5 variables)
3. **WEBSITE:** التحقق من استخدام VAR_WEBSITE_* variables أو إزالتها من CSV

---

**آخر تحديث:** 2025-12-07
