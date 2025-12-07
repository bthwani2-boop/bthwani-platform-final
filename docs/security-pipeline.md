# Security Pipeline Documentation
## توثيق خط الأمن في CI/CD

**التاريخ:** 2025-12-07  
**الموقع:** `.github/workflows/security-checks.yml`

---

## 📋 Security Checks المطبقة

### 1. Security Guards
- ✅ Logging PII Guard
- ✅ Idempotency Guard
- ✅ Webhook HMAC Guard

### 2. OPA Policy Tests
- ✅ Export Masked Only Policy
- ✅ Bulk Dry Run Required Policy
- ✅ Finance Dual Sign Policy
- ✅ Step-Up Required Policy

### 3. Privacy Catalog Validation
- ✅ Schema validation
- ✅ Duplicate rules check

### 4. Security Documentation Check
- ✅ Security Model documentation
- ✅ Privacy Model documentation

### 5. Dependency Security Scan
- ✅ npm audit
- ✅ Insecure packages check
- ✅ **Trivy vulnerability scanner** (مضاف حديثًا)

### 6. Secrets Detection
- ✅ Hardcoded secrets check
- ✅ PLACEHOLDER_* validation

---

## 🔧 KWD Service Security

### Dockerfile Security
- ✅ **Dockerfile موجود:** `infra/docker/KwdService.Dockerfile`
- ✅ Multi-stage build
- ✅ Non-root user (nestjs:nodejs)
- ✅ Health check
- ✅ Security headers

### Security Tools المطلوبة

#### Hadolint (Dockerfile Linting)
```yaml
- name: Run Hadolint
  uses: hadolint/hadolint-action@v2.0.0
  with:
    dockerfile: infra/docker/KwdService.Dockerfile
    failure-threshold: error
```

#### Trivy (Vulnerability Scanning)
```yaml
- name: Run Trivy vulnerability scanner
  uses: aquasecurity/trivy-action@master
  with:
    scan-type: 'fs'
    scan-ref: 'services/srv-kwd'
    format: 'sarif'
    output: 'trivy-results.sarif'
```

#### SBOM Generation
```bash
syft packages services/srv-kwd -o cyclonedx-json > sbom.json
```

#### SLSA Provenance
```yaml
- name: Generate SLSA Provenance
  uses: slsa-framework/slsa-github-generator@v1.4.0
```

---

## ✅ الحالة الحالية

### Security Checks Workflow
- ✅ موجود في `.github/workflows/security-checks.yml`
- ✅ Trivy مضاف حديثًا
- ⏳ Hadolint - يحتاج إضافة
- ⏳ SBOM Generation - يحتاج إضافة
- ⏳ SLSA Provenance - يحتاج إضافة

### KWD Service
- ✅ Dockerfile موجود
- ✅ Security best practices مطبقة
- ⏳ Security scanning في CI - يحتاج إضافة

---

## 📝 التوصيات

1. **إضافة Hadolint** للتحقق من Dockerfile quality
2. **إضافة SBOM generation** لـ supply chain security
3. **إضافة SLSA Provenance** لـ build attestation
4. **إضافة KWD-specific security checks** في workflow

---

**آخر تحديث:** 2025-12-07
