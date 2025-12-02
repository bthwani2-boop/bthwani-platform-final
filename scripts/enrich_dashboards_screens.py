#!/usr/bin/env python3
"""
المرحلة 2: إثراء الشاشات
DASH-TASK-101: إثراء ScreenTitle, Role, RelatedService لـ21 شاشة
"""

import csv
from pathlib import Path
from collections import defaultdict
from datetime import datetime

# المسارات
BASE_DIR = Path(__file__).parent.parent
EXTERNAL_DIR = BASE_DIR / "bthwani_dashboards_masters_full_exact"
REPORTS_DIR = BASE_DIR / "reports"

# الملفات
SSOT_SCREENS = BASE_DIR / "registry/master-ops/Master_SCREENS_CATALOG.csv"
EXT_SCREENS = EXTERNAL_DIR / "Master_SCREENS_CATALOG_DASH_FULL.csv"
SCREENS_DIFF = REPORTS_DIR / "dashboards_screens_diff.csv"


def clean_value(value: str) -> str:
    """تنظيف القيم"""
    if value is None:
        return ""
    return value.strip().strip('"').strip("'").strip()


def read_csv_file(filepath: Path) -> list:
    """قراءة ملف CSV"""
    with open(filepath, 'r', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f)
        return list(reader)


def write_csv_file(filepath: Path, data: list, fieldnames: list):
    """كتابة ملف CSV"""
    with open(filepath, 'w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(data)


def enrich_screens():
    """إثراء الشاشات"""
    print("\n" + "="*80)
    print("🎨 DASH-TASK-101: إثراء الشاشات")
    print("="*80)
    
    # قراءة الملفات
    print("📖 قراءة الملفات...")
    ssot_screens = read_csv_file(SSOT_SCREENS)
    ext_screens_raw = read_csv_file(EXT_SCREENS)
    diff_report = read_csv_file(SCREENS_DIFF)
    
    print(f"   SSoT: {len(ssot_screens)} سطر")
    print(f"   External: {len(ext_screens_raw)} سطر")
    print(f"   Diff Report: {len(diff_report)} سطر")
    
    # إزالة تكرارات External (نفس المنطق من التحليل)
    ext_screens_by_id = defaultdict(list)
    for screen in ext_screens_raw:
        screen_id = clean_value(screen.get('ScreenId', ''))
        if screen_id:
            ext_screens_by_id[screen_id].append(screen)
    
    ext_screens_unique = {}
    for screen_id, instances in ext_screens_by_id.items():
        best = max(instances, key=lambda x: sum(1 for v in x.values() if clean_value(v)))
        ext_screens_unique[screen_id] = best
    
    # تصفية الشاشات التي يمكن إثراؤها
    screens_to_enrich = [row for row in diff_report if row.get('status') == 'ENRICH']
    
    print(f"\n✅ الشاشات المستهدفة للإثراء: {len(screens_to_enrich)} شاشة")
    
    # تحويل SSoT إلى قاموس للوصول السريع
    ssot_screens_by_id = defaultdict(list)
    for i, screen in enumerate(ssot_screens):
        screen_id = clean_value(screen.get('ScreenId', ''))
        if screen_id:
            ssot_screens_by_id[screen_id].append((i, screen))
    
    # الإثراء
    changes_log = []
    updated_count = 0
    
    for enrich_row in screens_to_enrich:
        screen_id = enrich_row['ScreenId']
        
        if screen_id not in ext_screens_unique:
            print(f"   ⚠️ تخطي: {screen_id} (غير موجود في External)")
            continue
        
        if screen_id not in ssot_screens_by_id:
            print(f"   ⚠️ تخطي: {screen_id} (غير موجود في SSoT)")
            continue
        
        ext_screen = ext_screens_unique[screen_id]
        
        # نحتاج لإثراء أول instance فقط من كل ScreenId في SSoT
        ssot_instances = ssot_screens_by_id[screen_id]
        
        for idx, ssot_screen in ssot_instances:
            fields_updated = []
            
            # ScreenTitle
            if enrich_row.get('enrich_ScreenTitle') == 'YES':
                ssot_val = clean_value(ssot_screen.get('ScreenTitle', ''))
                ext_val = clean_value(ext_screen.get('ScreenTitle', ''))
                
                if not ssot_val and ext_val:
                    ssot_screens[idx]['ScreenTitle'] = ext_val
                    fields_updated.append(f"ScreenTitle: '' → '{ext_val}'")
            
            # Role
            if enrich_row.get('enrich_Role') == 'YES':
                ssot_val = clean_value(ssot_screen.get('Role', ''))
                ext_val = clean_value(ext_screen.get('Role', ''))
                
                if not ssot_val and ext_val:
                    ssot_screens[idx]['Role'] = ext_val
                    fields_updated.append(f"Role: '' → '{ext_val}'")
            
            # RelatedService
            if enrich_row.get('enrich_RelatedService') == 'YES':
                ssot_val = clean_value(ssot_screen.get('RelatedService', ''))
                ext_val = clean_value(ext_screen.get('RelatedService', ''))
                
                if not ssot_val and ext_val:
                    ssot_screens[idx]['RelatedService'] = ext_val
                    fields_updated.append(f"RelatedService: '' → '{ext_val}'")
            
            if fields_updated:
                updated_count += 1
                changes_log.append({
                    'ScreenId': screen_id,
                    'row_index': idx + 1,  # +1 for header
                    'changes': '; '.join(fields_updated),
                    'timestamp': datetime.now().isoformat()
                })
                
                # نحدث أول instance فقط لكل ScreenId
                break
    
    print(f"\n📊 النتائج:")
    print(f"   ✅ تم إثراء: {updated_count} سطر")
    print(f"   📝 التغييرات: {len(changes_log)} تغيير")
    
    # حفظ الملف المحدث
    if updated_count > 0:
        # backup أولاً
        backup_file = SSOT_SCREENS.parent / f"{SSOT_SCREENS.name}.backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        write_csv_file(backup_file, ssot_screens, ssot_screens[0].keys() if ssot_screens else [])
        print(f"\n💾 Backup: {backup_file}")
        
        # كتابة الملف المحدث
        write_csv_file(SSOT_SCREENS, ssot_screens, ssot_screens[0].keys() if ssot_screens else [])
        print(f"💾 تم تحديث: {SSOT_SCREENS}")
        
        # حفظ changelog
        changelog_file = REPORTS_DIR / "dashboards_enrichment_changelog.csv"
        write_csv_file(changelog_file, changes_log, ['ScreenId', 'row_index', 'changes', 'timestamp'])
        print(f"💾 Changelog: {changelog_file}")
        
        # عرض بعض الأمثلة
        print(f"\n✅ أمثلة على التغييرات:")
        for change in changes_log[:5]:
            print(f"   - {change['ScreenId']}: {change['changes']}")
        if len(changes_log) > 5:
            print(f"   ... و {len(changes_log) - 5} أخرى")
    else:
        print(f"\n⚠️ لم يتم إجراء أي تغييرات")
    
    return {
        'updated_count': updated_count,
        'changes_log': changes_log
    }


def main():
    """البرنامج الرئيسي"""
    print("\n" + "="*80)
    print("🚀 المرحلة 2: إثراء الشاشات (Low Risk)")
    print("="*80)
    
    try:
        results = enrich_screens()
        
        print("\n" + "="*80)
        print("✅ المرحلة 2 مكتملة بنجاح!")
        print("="*80)
        print(f"\n📊 الملخص:")
        print(f"   - تم إثراء: {results['updated_count']} سطر")
        print(f"   - الحقول المثراة: ScreenTitle, Role, RelatedService")
        print(f"   - الخطورة: Low ✅")
        print(f"   - التأثير: metadata فقط (لا تأثير على الكود)")
        
        print(f"\n📁 الملفات المُنتَجة:")
        print(f"   - registry/master-ops/Master_SCREENS_CATALOG.csv (محدث)")
        print(f"   - registry/master-ops/Master_SCREENS_CATALOG.csv.backup_* (نسخة احتياطية)")
        print(f"   - reports/dashboards_enrichment_changelog.csv (سجل التغييرات)")
        
        print(f"\n✅ الخطوات التالية:")
        print(f"   1. راجع: reports/dashboards_enrichment_changelog.csv")
        print(f"   2. راجع: git diff registry/master-ops/Master_SCREENS_CATALOG.csv")
        print(f"   3. اختبر: pnpm run build:openapi")
        print(f"   4. اختبر: pnpm exec tsx scripts/check-routes-parity.ts")
        
        return 0
        
    except Exception as e:
        print(f"\n❌ خطأ: {e}")
        import traceback
        traceback.print_exc()
        return 1


if __name__ == '__main__':
    exit(main())

