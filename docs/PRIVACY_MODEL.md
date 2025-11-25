# نموذج الخصوصية والتصنيف (Privacy & Data Classification Model)

## الهدف

حماية بيانات المستخدمين والامتثال لقوانين الخصوصية العالمية مع ضمان سلامة العمليات التجارية.

## 1. تصنيف البيانات (Data Classification)

### مستويات الخصوصية (PII Levels)

#### None (غير شخصية)
بيانات لا تحتوي على معلومات تعريفية شخصية:
- معرفات داخلية (user_id, order_id)
- بيانات إحصائية مجمعة
- معلومات عامة عن الخدمات

#### Low (منخفضة الحساسية)
بيانات غير مباشرة يمكن أن تساعد في التعريف:
- منطقة جغرافية عامة (مدينة، منطقة)
- نوع الجهاز أو المتصفح
- أوقات النشاط العامة

#### Medium (متوسطة الحساسية)
بيانات تعريفية مباشرة:
- تاريخ الميلاد
- الجنس أو الحالة الاجتماعية
- معلومات التوظيف (غير المالية)
- رقم الهاتف المُقنع

#### High (عالية الحساسية)
بيانات حساسة جداً تتطلب حماية خاصة:
- رقم الهاتف الكامل
- عنوان البريد الإلكتروني الكامل
- تفاصيل البطاقة المصرفية
- الموقع الدقيق (GPS coordinates)
- البيانات الطبية
- رقم الهوية الوطنية

### تصنيف الخدمات

#### DSH (Delivery Service Hub)
- **High**: الموقع الدقيق، تفاصيل التوصيل
- **Medium**: معلومات العملاء والكباتن
- **Low**: إحصائيات التوصيل

#### WLT (Wallet)
- **High**: أرصدة، معاملات مالية، تفاصيل البطاقات
- **Medium**: تاريخ المعاملات المجمع
- **Low**: إحصائيات الاستخدام

#### ESF (Emergency Services)
- **High**: البيانات الطبية، تفاصيل الطوارئ
- **Medium**: معلومات التواصل
- **Low**: إحصائيات الخدمة

#### SND/MRF (Messaging & Reports)
- **High**: محتوى الرسائل، تقارير حساسة
- **Medium**: بيانات المرسل والمستقبل
- **Low**: إحصائيات الاستخدام

## 2. استراتيجيات المسح (Masking Strategies)

### Phone Numbers
```typescript
// قبل المسح: +966501234567
// بعد المسح: +96650****67
maskPhone(phone: string): string {
  return phone.replace(/(\+\d{5})\d{4}(\d{2})/, '$1****$2');
}
```

### Email Addresses
```typescript
// قبل المسح: user@example.com
// بعد المسح: u***r@example.com
maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  const masked = local[0] + '***' + local[local.length - 1];
  return `${masked}@${domain}`;
}
```

### Geographic Data (Geohashing)
```typescript
// قبل: 24.7136, 46.6753 (Riyadh coordinates)
// بعد: geohash precision 6: suq9m7
geohashLocation(lat: number, lng: number): string {
  return geohash.encode(lat, lng, 6);
}
```

### Financial Amounts
```typescript
// قبل: 12345.67
// بعد: 12000 (rounded to nearest 1000)
maskFinancial(amount: number): number {
  return Math.round(amount / 1000) * 1000;
}
```

## 3. التشفير (Encryption)

### AES-GCM Implementation
```typescript
import { createCipherGCM, createDecipherGCM } from 'crypto';

class AesGcmEncryption {
  private algorithm = 'aes-256-gcm';
  private keyLength = 32; // 256 bits

  async encrypt(text: string, key: Buffer): Promise<string> {
    const iv = crypto.randomBytes(16);
    const cipher = createCipherGCM(this.algorithm, key, iv);

    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag();

    return JSON.stringify({
      encrypted,
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex')
    });
  }

  async decrypt(encryptedData: string, key: Buffer): Promise<string> {
    const { encrypted, iv, authTag } = JSON.parse(encryptedData);

    const decipher = createDecipherGCM(this.algorithm, key, Buffer.from(iv, 'hex'));
    decipher.setAuthTag(Buffer.from(authTag, 'hex'));

    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  }
}
```

### Key Management
- **تخزين المفاتيح**: Vault فقط (G-NO-SECRETS)
- **دوران المفاتيح**: كل 30 يوم تلقائياً
- **مفاتيح منفصلة**: لكل service وبيئة
- **نسخ احتياطي**: مشفر وموزع

### حقول مشفرة حسب الخدمة

#### DSH
- `orders.delivery_notes`
- `captains.current_location` (للتاريخ)

#### ESF
- `requests.medical_details`
- `matches.donor_medical_info`

#### SND/MRF
- `messages.content`
- `reports.description`

## 4. سياسات التصدير (Export Policies)

### تصدير مُقنع فقط (Masked-Only)
```rego
# OPA Policy: export_masked_only.rego
allow {
  input.user.role in ["admin", "finance", "hr"]
  input.export.masking_applied == true
  check_privacy_catalog_compliance(input.export.fields)
}
```

### تصدير مجمع فقط (Aggregated-Only)
للبيانات عالية الحساسية:
- لا يُسمح بتصدير فردي
- فقط إحصائيات مجمعة
- بدون تفاصيل تعريفية

### تصدير محظور (Forbidden)
- بيانات طبية خام
- أرقام هوية وطنية
- مفاتيح تشفير
- بيانات أمنية

## 5. سياسات الاحتفاظ (Retention Policies)

### فترات الاحتفاظ الأساسية

#### بيانات المعاملات (7 سنوات)
```json
{
  "orders": 2555,
  "transactions": 2555,
  "payments": 2555,
  "settlements": 2555
}
```

#### بيانات التواصل (30-90 يوم)
```json
{
  "chats": {
    "dsh": 30,
    "snd": 30,
    "esf": 90
  },
  "notifications": 90,
  "support_tickets": 365
}
```

#### بيانات الموقع (90 يوم)
```json
{
  "captain_locations": 90,
  "user_locations": 90,
  "tracking_history": 90
}
```

#### بيانات طبية (2 سنة)
```json
{
  "esf_requests": 730,
  "esf_matches": 730,
  "medical_reports": 730
}
```

### تنفيذ الاحتفاظ
```typescript
// services/shared/src/jobs/retention-cleanup.job.ts
export class RetentionCleanupJob {
  @Cron('0 2 * * *') // Daily at 2 AM
  async cleanupExpiredData() {
    const tables = await this.privacyCatalogService.getAllTables();

    for (const table of tables) {
      if (table.retention_days > 0) {
        await this.databaseService.deleteExpiredRecords(
          table.table_name,
          table.retention_days
        );
      }
    }
  }
}
```

## 6. كتالوج الخصوصية (Privacy Catalog)

### الهيكل الشامل
```csv
service_code,table_name,field_name,pii_level,contains_phone,contains_location,encryption_required,masking_strategy,retention_days,export_policy,notes
dsh,orders,user_id,none,false,false,none,none,2555,allowed,"7 years retention"
dsh,orders,phone_number,high,true,false,none,phone_partial,2555,masked,"Show last 4 digits"
dsh,captains,current_location,high,false,true,aes_gcm,geohash,90,masked,"GPS coordinates"
esf,requests,blood_type,high,false,false,aes_gcm,redact,730,forbidden,"Medical data"
```

### استخدام الكتالوج
- **OPA Policies**: للتحقق من تصدير البيانات
- **Application Code**: لتطبيق المسح والتشفير
- **Jobs**: للاحتفاظ بالبيانات
- **Auditing**: للتحقق من الامتثال

## 7. التكامل مع النظام

### مع خدمة OPA Guard
```typescript
// services/srv-dsh/src/application/services/opa-guard.service.ts
@Injectable()
export class OpaGuardService {
  async checkExportPermission(userId: string, fields: string[]): Promise<boolean> {
    const catalog = await this.privacyCatalogService.getFields(fields);
    const input = { user: { id: userId }, export: { fields }, privacy_catalog: catalog };

    return this.opaService.evaluate('export_masked_only', input);
  }
}
```

### مع خدمة التشفير
```typescript
// services/shared/src/services/encryption.service.ts
@Injectable()
export class EncryptionService {
  async encryptField(service: string, field: string, value: string): Promise<string> {
    const config = await this.privacyCatalogService.getFieldConfig(service, field);

    if (config.encryption_required === 'aes_gcm') {
      const key = await this.vaultService.getKey(service);
      return this.aesGcmService.encrypt(value, key);
    }

    return value;
  }
}
```

## 8. المراقبة والامتثال

### مراقبة الامتثال
- فحص يومي للبيانات المخزنة
- تقارير شهرية للامتثال
- تنبيهات عند انتهاكات الخصوصية

### اختبار الاختراق
- اختبارات أمنية دورية
- فحص الثغرات في التشفير
- التحقق من سلامة المسح

## 9. معايير الخروج

- [ ] PRIVACY_CATALOG.csv مُحدث ومغطي لجميع الجداول
- [ ] تطبيق المسح في جميع واجهات التصدير
- [ ] تشفير الحقول الحساسة مفعل
- [ ] Jobs الاحتفاظ بالبيانات تعمل يومياً
- [ ] اختبارات الخصوصية تمر في CI
- [ ] تدقيق الامتثال شهري

## المراجع

- [Security Model](SECURITY_MODEL.md)
- [Privacy Catalog](../security/PRIVACY_CATALOG.csv)
- [Governance Guards](../governance/README.md)
