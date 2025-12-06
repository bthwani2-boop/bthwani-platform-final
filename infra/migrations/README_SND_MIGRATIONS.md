# SND Service Migrations

## Overview

هذا المجلد يحتوي على migrations لخدمة SND بعد Migration الطلبات الفورية إلى DSH Thwani.

## Migrations List

### 1. Migration20250215000002_CreateSndProvidersTable
**الوصف**: إنشاء جدول `snd_providers` لمقدمي الخدمات المتخصصة

**التغييرات**:
- إنشاء جدول `snd_providers`
- إضافة indexes

**SQL Script**: `migrations/sql/snd_providers_migration.sql`

### 2. Migration20250215000003_UpdateSndRequestsForSpecializedOnly
**الوصف**: تحديث جدول `snd_requests` لإزالة حقول الطلبات الفورية

**التغييرات**:
- إزالة `assigned_captain_id`
- إزالة حقول pricing (`price_min_yer`, `price_max_yer`, `price_final_yer`)
- إزالة حقول proof-of-close (`close_code`, `close_recipient_name`, `closed_at`)
- إزالة حقول ledger (`ledger_transaction_id`, `ledger_entry_type`)
- تحديث constraints للـ `type`, `status`, `routing_type`

**SQL Script**: `migrations/sql/snd_requests_update_migration.sql`

## كيفية التطبيق

### باستخدام MikroORM CLI:
```bash
npm run migration:up
```

### يدوياً باستخدام SQL:
```bash
psql -h localhost -U your_user -d your_database -f migrations/sql/snd_providers_migration.sql
psql -h localhost -U your_user -d your_database -f migrations/sql/snd_requests_update_migration.sql
```

## Rollback

راجع `docs/explainar/SND_DEPLOYMENT_GUIDE.md` لخطوات Rollback.

