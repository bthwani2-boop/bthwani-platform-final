#!/usr/bin/env python3
"""
تحليل شامل للمجلد الخارجي bthwani_dashboards_masters_full_exact
مقارنة مع SSoT الحالية
"""

import csv
import json
from pathlib import Path
from collections import defaultdict
from typing import Dict, List, Set, Tuple

# المسارات
BASE_DIR = Path(__file__).parent.parent
EXTERNAL_DIR = BASE_DIR / "bthwani_dashboards_masters_full_exact"
REPORTS_DIR = BASE_DIR / "reports"
REPORTS_DIR.mkdir(exist_ok=True)

# ملفات SSoT الحالية
SSOT_OPS_UNIVERSE = BASE_DIR / "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv"
SSOT_SCREENS = BASE_DIR / "registry/master-ops/Master_SCREENS_CATALOG.csv"
SSOT_TRACE = BASE_DIR / "registry/master-ops/Master_TRACEABILITY.csv"

# ملفات المجلد الخارجي
EXT_OPS_UNIVERSE = EXTERNAL_DIR / "Master_OPERATIONS_UNIVERSE_DASH_FULL.csv"
EXT_SCREENS = EXTERNAL_DIR / "Master_SCREENS_CATALOG_DASH_FULL.csv"
EXT_TRACE = EXTERNAL_DIR / "Master_TRACEABILITY_DASH_FULL.csv"
EXT_OAS_OPS = EXTERNAL_DIR / "Master_OAS_OPERATIONS_DASH_FULL.csv"


def read_csv_file(filepath: Path) -> List[Dict]:
    """قراءة ملف CSV وإرجاعه كقائمة من القواميس"""
    if not filepath.exists():
        print(f"⚠️ الملف غير موجود: {filepath}")
        return []
    
    with open(filepath, 'r', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f)
        return list(reader)


def clean_value(value: str) -> str:
    """تنظيف القيم من BOM وعلامات الاقتباس الزائدة"""
    if value is None:
        return ""
    return value.strip().strip('"').strip("'").strip()


# ==============================================================================
# DASH-TASK-001: مقارنة العمليات
# ==============================================================================

def task_001_compare_operations():
    """مقارنة العمليات بين External و SSoT"""
    print("\n" + "="*80)
    print("📊 DASH-TASK-001: مقارنة العمليات")
    print("="*80)
    
    # قراءة الملفات
    print("📖 قراءة الملفات...")
    ssot_ops = read_csv_file(SSOT_OPS_UNIVERSE)
    ext_ops = read_csv_file(EXT_OPS_UNIVERSE)
    
    print(f"   SSoT: {len(ssot_ops)} عملية")
    print(f"   External: {len(ext_ops)} عملية")
    
    # استخراج op_uid
    ssot_op_uids = {clean_value(op.get('op_uid', '')) for op in ssot_ops if op.get('op_uid')}
    ext_op_uids = {clean_value(op.get('op_uid', '')) for op in ext_ops if op.get('op_uid')}
    
    # تصفية Dashboard ops فقط من SSoT
    dashboard_prefixes = ['ADMIN:', 'BI:', 'GOV:', 'FIN:', 'FLEET:', 'PRODUCTS:', 'TECH:', 'HR:', 'MKT:', 'DLS:', 'SERVICES:']
    ssot_dash_ops = {op_uid for op_uid in ssot_op_uids if any(op_uid.startswith(prefix) for prefix in dashboard_prefixes)}
    
    print(f"   SSoT Dashboard ops: {len(ssot_dash_ops)} عملية")
    
    # المقارنة
    common = ext_op_uids & ssot_op_uids
    new_in_ext = ext_op_uids - ssot_op_uids
    only_in_ssot = ssot_dash_ops - ext_op_uids
    
    print(f"\n📈 النتائج:")
    print(f"   ✅ مشتركة: {len(common)} عملية")
    print(f"   ➕ جديدة في External: {len(new_in_ext)} عملية")
    print(f"   ➖ موجودة في SSoT فقط: {len(only_in_ssot)} عملية")
    
    # تحليل مفصل للعمليات المشتركة
    print(f"\n🔍 تحليل العمليات المشتركة...")
    
    # تحويل إلى قواميس للوصول السريع
    ssot_ops_dict = {clean_value(op.get('op_uid', '')): op for op in ssot_ops if op.get('op_uid')}
    ext_ops_dict = {clean_value(op.get('op_uid', '')): op for op in ext_ops if op.get('op_uid')}
    
    # التحليل
    results = []
    fields_to_compare = ['service_code', 'action_id', 'dashboard_tab_id', 'surface_id', 'priority_score', 
                         'complexity_score', 'is_from_openapi', 'is_from_code', 'is_from_ui']
    
    enrich_count = 0
    conflict_count = 0
    match_count = 0
    
    for op_uid in sorted(common):
        ssot_op = ssot_ops_dict[op_uid]
        ext_op = ext_ops_dict[op_uid]
        
        conflicts = []
        enrichments = []
        
        for field in fields_to_compare:
            ssot_val = clean_value(ssot_op.get(field, ''))
            ext_val = clean_value(ext_op.get(field, ''))
            
            if not ssot_val and ext_val:
                # فرصة إثراء
                enrichments.append(f"{field}:{ext_val}")
            elif ssot_val and ext_val and ssot_val != ext_val:
                # تعارض
                conflicts.append(f"{field}:{ssot_val}→{ext_val}")
        
        status = "MATCH"
        if enrichments:
            status = "ENRICH"
            enrich_count += 1
        if conflicts:
            if status == "ENRICH":
                status = "ENRICH+CONFLICT"
            else:
                status = "CONFLICT"
            conflict_count += 1
        if status == "MATCH":
            match_count += 1
        
        results.append({
            'op_uid': op_uid,
            'status': status,
            'ssot_service_code': ssot_op.get('service_code', ''),
            'ext_service_code': ext_op.get('service_code', ''),
            'ssot_action_id': ssot_op.get('action_id', ''),
            'ext_action_id': ext_op.get('action_id', ''),
            'conflicts': '; '.join(conflicts) if conflicts else '',
            'enrichments': '; '.join(enrichments) if enrichments else '',
            'notes': ''
        })
    
    print(f"   📍 متطابقة تمامًا: {match_count} عملية")
    print(f"   🔵 يمكن إثراؤها: {enrich_count} عملية")
    print(f"   🔴 بها تعارضات: {conflict_count} عملية")
    
    # حفظ التقرير
    report_file = REPORTS_DIR / "dashboards_operations_diff.csv"
    with open(report_file, 'w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=['op_uid', 'status', 'ssot_service_code', 'ext_service_code', 
                                                'ssot_action_id', 'ext_action_id', 'conflicts', 'enrichments', 'notes'])
        writer.writeheader()
        writer.writerows(results)
    
    print(f"\n💾 تم حفظ التقرير: {report_file}")
    
    # العمليات الجديدة
    if new_in_ext:
        print(f"\n➕ العمليات الجديدة في External ({len(new_in_ext)}):")
        for op_uid in sorted(list(new_in_ext)[:10]):
            print(f"   - {op_uid}")
        if len(new_in_ext) > 10:
            print(f"   ... و {len(new_in_ext) - 10} أخرى")
        
        # حفظ قائمة العمليات الجديدة
        new_ops_file = REPORTS_DIR / "dashboards_operations_new.csv"
        new_ops_data = [ext_ops_dict[op_uid] for op_uid in new_in_ext if op_uid in ext_ops_dict]
        if new_ops_data:
            with open(new_ops_file, 'w', encoding='utf-8', newline='') as f:
                writer = csv.DictWriter(f, fieldnames=new_ops_data[0].keys())
                writer.writeheader()
                writer.writerows(new_ops_data)
            print(f"   💾 حفظ في: {new_ops_file}")
    
    return {
        'common': len(common),
        'new': len(new_in_ext),
        'match': match_count,
        'enrich': enrich_count,
        'conflict': conflict_count
    }


# ==============================================================================
# DASH-TASK-002: مقارنة الشاشات
# ==============================================================================

def task_002_compare_screens():
    """مقارنة الشاشات بين External و SSoT"""
    print("\n" + "="*80)
    print("📱 DASH-TASK-002: مقارنة الشاشات")
    print("="*80)
    
    # قراءة الملفات
    print("📖 قراءة الملفات...")
    ssot_screens = read_csv_file(SSOT_SCREENS)
    ext_screens_raw = read_csv_file(EXT_SCREENS)
    
    print(f"   SSoT: {len(ssot_screens)} سطر")
    print(f"   External (raw): {len(ext_screens_raw)} سطر")
    
    # إزالة التكرارات من External (اختيار الأكثر اكتمالاً)
    print("\n🔄 إزالة التكرارات من External...")
    ext_screens_by_id = defaultdict(list)
    for screen in ext_screens_raw:
        screen_id = clean_value(screen.get('ScreenId', ''))
        if screen_id:
            ext_screens_by_id[screen_id].append(screen)
    
    # اختيار الأفضل لكل ScreenId
    ext_screens_unique = {}
    duplicates_info = []
    
    for screen_id, instances in ext_screens_by_id.items():
        if len(instances) > 1:
            # تكرار - اختر الأكثر اكتمالاً
            best = max(instances, key=lambda x: sum(1 for v in x.values() if clean_value(v)))
            ext_screens_unique[screen_id] = best
            
            duplicates_info.append({
                'ScreenId': screen_id,
                'count': len(instances),
                'sources': '; '.join(clean_value(inst.get('SourceFile', '')) for inst in instances),
                'chosen_completeness': sum(1 for v in best.values() if clean_value(v))
            })
        else:
            ext_screens_unique[screen_id] = instances[0]
    
    print(f"   ✅ شاشات فريدة: {len(ext_screens_unique)}")
    print(f"   🔁 تكرارات: {len(duplicates_info)} شاشة مكررة")
    
    # حفظ تقرير التكرارات
    if duplicates_info:
        dup_file = REPORTS_DIR / "dashboards_screens_duplicates_detail.csv"
        with open(dup_file, 'w', encoding='utf-8', newline='') as f:
            writer = csv.DictWriter(f, fieldnames=['ScreenId', 'count', 'sources', 'chosen_completeness'])
            writer.writeheader()
            writer.writerows(duplicates_info)
        print(f"   💾 تقرير التكرارات: {dup_file}")
    
    # استخراج ScreenId من SSoT
    ssot_screen_ids = {clean_value(s.get('ScreenId', '')) for s in ssot_screens if s.get('ScreenId')}
    ext_screen_ids = set(ext_screens_unique.keys())
    
    # المقارنة
    common = ext_screen_ids & ssot_screen_ids
    new_in_ext = ext_screen_ids - ssot_screen_ids
    
    print(f"\n📈 النتائج:")
    print(f"   ✅ مشتركة: {len(common)} شاشة")
    print(f"   ➕ جديدة في External: {len(new_in_ext)} شاشة")
    
    # تحليل فرص الإثراء
    print(f"\n🔍 تحليل فرص الإثراء...")
    
    ssot_screens_dict = {}
    for screen in ssot_screens:
        screen_id = clean_value(screen.get('ScreenId', ''))
        if screen_id and screen_id not in ssot_screens_dict:
            ssot_screens_dict[screen_id] = screen
    
    fields_to_enrich = ['ScreenTitle', 'MainEndpoint', 'Role', 'RelatedService', 'Status']
    
    results = []
    enrich_counts = {field: 0 for field in fields_to_enrich}
    
    for screen_id in sorted(common):
        if screen_id not in ssot_screens_dict:
            continue
            
        ssot_screen = ssot_screens_dict[screen_id]
        ext_screen = ext_screens_unique[screen_id]
        
        enrichments = {}
        conflicts = []
        
        for field in fields_to_enrich:
            ssot_val = clean_value(ssot_screen.get(field, ''))
            ext_val = clean_value(ext_screen.get(field, ''))
            
            if not ssot_val and ext_val:
                enrichments[field] = 'YES'
                enrich_counts[field] += 1
            elif ssot_val and ext_val and ssot_val != ext_val:
                conflicts.append(f"{field}:{ssot_val}→{ext_val}")
            else:
                enrichments[field] = 'NO'
        
        results.append({
            'ScreenId': screen_id,
            'status': 'ENRICH' if any(v == 'YES' for v in enrichments.values()) else 'MATCH',
            **{f'enrich_{field}': enrichments.get(field, 'NO') for field in fields_to_enrich},
            'conflicts': '; '.join(conflicts) if conflicts else '',
            'notes': ''
        })
    
    print(f"\n📊 فرص الإثراء:")
    for field, count in enrich_counts.items():
        if count > 0:
            print(f"   🔵 {field}: {count} شاشة")
    
    # حفظ التقرير
    report_file = REPORTS_DIR / "dashboards_screens_diff.csv"
    with open(report_file, 'w', encoding='utf-8', newline='') as f:
        fieldnames = ['ScreenId', 'status'] + [f'enrich_{f}' for f in fields_to_enrich] + ['conflicts', 'notes']
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(results)
    
    print(f"\n💾 تم حفظ التقرير: {report_file}")
    
    # الشاشات الجديدة
    if new_in_ext:
        print(f"\n➕ الشاشات الجديدة ({len(new_in_ext)}):")
        for screen_id in sorted(list(new_in_ext)[:10]):
            screen = ext_screens_unique[screen_id]
            title = clean_value(screen.get('ScreenTitle', ''))
            print(f"   - {screen_id}: {title[:50] if title else '(بدون عنوان)'}")
        if len(new_in_ext) > 10:
            print(f"   ... و {len(new_in_ext) - 10} أخرى")
        
        # حفظ قائمة الشاشات الجديدة
        new_screens_file = REPORTS_DIR / "dashboards_screens_new.csv"
        new_screens_data = [ext_screens_unique[sid] for sid in new_in_ext]
        if new_screens_data:
            with open(new_screens_file, 'w', encoding='utf-8', newline='') as f:
                writer = csv.DictWriter(f, fieldnames=new_screens_data[0].keys())
                writer.writeheader()
                writer.writerows(new_screens_data)
            print(f"   💾 حفظ في: {new_screens_file}")
    
    return {
        'common': len(common),
        'new': len(new_in_ext),
        'duplicates': len(duplicates_info),
        'enrich_opportunities': enrich_counts
    }


# ==============================================================================
# DASH-TASK-003: مقارنة الـTrace
# ==============================================================================

def task_003_compare_trace():
    """مقارنة روابط Trace بين External و SSoT"""
    print("\n" + "="*80)
    print("🔗 DASH-TASK-003: مقارنة الـTrace")
    print("="*80)
    
    # قراءة الملفات
    print("📖 قراءة الملفات...")
    ssot_trace = read_csv_file(SSOT_TRACE)
    ext_trace = read_csv_file(EXT_TRACE)
    
    print(f"   SSoT: {len(ssot_trace)} رابط")
    print(f"   External: {len(ext_trace)} رابط")
    
    # تنظيف وتكوين مفاتيح
    def make_trace_key(row):
        screen_id = clean_value(row.get('ScreenId', ''))
        op_id = clean_value(row.get('OperationId', ''))
        if screen_id and op_id:
            return f"{screen_id}||{op_id}"
        return None
    
    ssot_trace_keys = {make_trace_key(t) for t in ssot_trace if make_trace_key(t)}
    ext_trace_keys_raw = [make_trace_key(t) for t in ext_trace]
    ext_trace_keys = {k for k in ext_trace_keys_raw if k}
    
    invalid_count = len([k for k in ext_trace_keys_raw if not k])
    
    print(f"   SSoT (valid): {len(ssot_trace_keys)} رابط")
    print(f"   External (valid): {len(ext_trace_keys)} رابط")
    print(f"   External (invalid): {invalid_count} رابط")
    
    # المقارنة
    common = ext_trace_keys & ssot_trace_keys
    new_in_ext = ext_trace_keys - ssot_trace_keys
    
    print(f"\n📈 النتائج:")
    print(f"   ✅ مشتركة: {len(common)} رابط")
    print(f"   ➕ جديدة في External: {len(new_in_ext)} رابط")
    
    # التحقق من صحة الروابط الجديدة
    print(f"\n🔍 التحقق من صحة الروابط الجديدة...")
    
    # قراءة قوائم الشاشات والعمليات
    ssot_ops = read_csv_file(SSOT_OPS_UNIVERSE)
    ssot_screens = read_csv_file(SSOT_SCREENS)
    ssot_op_uids = {clean_value(op.get('op_uid', '')) for op in ssot_ops if op.get('op_uid')}
    ssot_screen_ids = {clean_value(s.get('ScreenId', '')) for s in ssot_screens if s.get('ScreenId')}
    
    ext_trace_dict = {}
    for t in ext_trace:
        key = make_trace_key(t)
        if key:
            ext_trace_dict[key] = t
    
    valid_new_traces = []
    invalid_new_traces = []
    
    for trace_key in new_in_ext:
        screen_id, op_id = trace_key.split('||')
        trace_data = ext_trace_dict.get(trace_key, {})
        
        screen_exists = screen_id in ssot_screen_ids
        op_exists = op_id in ssot_op_uids
        
        status = 'VALID' if (screen_exists and op_exists) else 'INVALID'
        
        result = {
            'ScreenId': screen_id,
            'OperationId': op_id,
            'status': status,
            'screen_exists': 'YES' if screen_exists else 'NO',
            'operation_exists': 'YES' if op_exists else 'NO',
            'Surface': clean_value(trace_data.get('Surface', '')),
            'surfaceId': clean_value(trace_data.get('surfaceId', '')),
            'notes': f"Screen not found" if not screen_exists else (f"Operation not found" if not op_exists else '')
        }
        
        if status == 'VALID':
            valid_new_traces.append(result)
        else:
            invalid_new_traces.append(result)
    
    print(f"   ✅ روابط صالحة للإضافة: {len(valid_new_traces)}")
    print(f"   ❌ روابط غير صالحة: {len(invalid_new_traces)}")
    
    # حفظ التقرير
    report_file = REPORTS_DIR / "dashboards_trace_diff.csv"
    all_new_traces = valid_new_traces + invalid_new_traces
    if all_new_traces:
        with open(report_file, 'w', encoding='utf-8', newline='') as f:
            writer = csv.DictWriter(f, fieldnames=all_new_traces[0].keys())
            writer.writeheader()
            writer.writerows(all_new_traces)
        print(f"\n💾 تم حفظ التقرير: {report_file}")
    
    # أمثلة
    if valid_new_traces:
        print(f"\n✅ أمثلة على الروابط الصالحة:")
        for trace in valid_new_traces[:5]:
            print(f"   - {trace['ScreenId']} ↔ {trace['OperationId']}")
    
    if invalid_new_traces:
        print(f"\n❌ أمثلة على الروابط غير الصالحة:")
        for trace in invalid_new_traces[:5]:
            print(f"   - {trace['ScreenId']} ↔ {trace['OperationId']} ({trace['notes']})")
    
    return {
        'common': len(common),
        'new_valid': len(valid_new_traces),
        'new_invalid': len(invalid_new_traces)
    }


# ==============================================================================
# DASH-TASK-004: فحص التناقضات
# ==============================================================================

def task_004_check_inconsistencies():
    """فحص التناقضات في بيانات المجلد الخارجي"""
    print("\n" + "="*80)
    print("⚠️ DASH-TASK-004: فحص التناقضات")
    print("="*80)
    
    ext_ops_universe = read_csv_file(EXT_OPS_UNIVERSE)
    ext_oas_ops = read_csv_file(EXT_OAS_OPS)
    
    issues = []
    
    # 1. فحص service_code
    print("\n🔍 1. فحص service_code...")
    
    service_code_universe = defaultdict(int)
    service_code_oas = defaultdict(int)
    
    for op in ext_ops_universe:
        sc = clean_value(op.get('service_code', ''))
        service_code_universe[sc] += 1
    
    for op in ext_oas_ops:
        sc = clean_value(op.get('service_code', ''))
        service_code_oas[sc] += 1
    
    print(f"   UNIVERSE service_code:")
    for sc, count in sorted(service_code_universe.items()):
        print(f"     - {sc}: {count} عملية")
    
    print(f"   OAS service_code:")
    for sc, count in sorted(service_code_oas.items()):
        print(f"     - {sc}: {count} عملية")
    
    if service_code_universe != service_code_oas:
        issues.append({
            'issue_type': 'service_code_mismatch',
            'severity': 'MEDIUM',
            'description': 'تعارض service_code بين UNIVERSE و OAS',
            'affected_count': len(ext_ops_universe),
            'recommendation': '[TBD] يحتاج قرار بشري'
        })
    
    # 2. فحص is_from_openapi
    print(f"\n🔍 2. فحص is_from_openapi...")
    
    is_from_openapi_false = sum(1 for op in ext_ops_universe if clean_value(op.get('is_from_openapi', '')).lower() == 'false')
    is_from_openapi_true = sum(1 for op in ext_ops_universe if clean_value(op.get('is_from_openapi', '')).lower() == 'true')
    
    print(f"   is_from_openapi=False: {is_from_openapi_false} عملية")
    print(f"   is_from_openapi=True: {is_from_openapi_true} عملية")
    
    if is_from_openapi_false > 0 and len(ext_oas_ops) > 0:
        print(f"   ⚠️ تناقض: يوجد {len(ext_oas_ops)} عملية في OAS لكن is_from_openapi=False")
        issues.append({
            'issue_type': 'is_from_openapi_contradiction',
            'severity': 'LOW',
            'description': 'جميع العمليات لديها is_from_openapi=False رغم وجود OpenAPI',
            'affected_count': is_from_openapi_false,
            'recommendation': '[REFINE] تصحيح إلى True'
        })
    
    # 3. فحص op_uid format
    print(f"\n🔍 3. فحص تنسيق op_uid...")
    
    invalid_format = []
    for op in ext_ops_universe:
        op_uid = clean_value(op.get('op_uid', ''))
        # التنسيق المتوقع: SERVICE:METHOD:/api/path
        if op_uid and ':' in op_uid:
            parts = op_uid.split(':', 2)
            if len(parts) != 3:
                invalid_format.append(op_uid)
        else:
            invalid_format.append(op_uid)
    
    if invalid_format:
        print(f"   ⚠️ تنسيق غير صحيح: {len(invalid_format)} عملية")
        issues.append({
            'issue_type': 'invalid_op_uid_format',
            'severity': 'LOW',
            'description': 'بعض op_uid لا تطابق التنسيق المتوقع',
            'affected_count': len(invalid_format),
            'recommendation': 'فحص يدوي'
        })
    else:
        print(f"   ✅ جميع op_uid بتنسيق صحيح")
    
    # حفظ التقرير
    report_file = REPORTS_DIR / "dashboards_inconsistencies.md"
    with open(report_file, 'w', encoding='utf-8') as f:
        f.write("# تقرير التناقضات - Dashboards Masters Intake\n\n")
        f.write(f"**التاريخ**: 2 ديسمبر 2025\n\n")
        f.write(f"**عدد المشاكل المكتشفة**: {len(issues)}\n\n")
        f.write("---\n\n")
        
        for i, issue in enumerate(issues, 1):
            f.write(f"## {i}. {issue['issue_type']}\n\n")
            f.write(f"**الخطورة**: `{issue['severity']}`\n\n")
            f.write(f"**الوصف**: {issue['description']}\n\n")
            f.write(f"**العناصر المتأثرة**: {issue['affected_count']}\n\n")
            f.write(f"**التوصية**: {issue['recommendation']}\n\n")
            f.write("---\n\n")
    
    print(f"\n💾 تم حفظ التقرير: {report_file}")
    
    return {
        'issues_count': len(issues),
        'issues': issues
    }


# ==============================================================================
# DASH-TASK-303: تحليل التكرارات (تم في TASK-002)
# ==============================================================================

# (تم تضمينه في task_002_compare_screens)


# ==============================================================================
# الملخص النهائي
# ==============================================================================

def generate_summary(results: Dict):
    """إنشاء ملخص نهائي"""
    print("\n" + "="*80)
    print("📊 الملخص النهائي - المرحلة 1: التحليل")
    print("="*80)
    
    summary_file = REPORTS_DIR / "dashboards_analysis_summary.md"
    
    with open(summary_file, 'w', encoding='utf-8') as f:
        f.write("# ملخص التحليل - Dashboards Masters Intake\n\n")
        f.write(f"**التاريخ**: 2 ديسمبر 2025\n\n")
        f.write("---\n\n")
        
        f.write("## 📊 العمليات (Operations)\n\n")
        ops = results.get('operations', {})
        f.write(f"- **مشتركة**: {ops.get('common', 0)} عملية\n")
        f.write(f"- **جديدة**: {ops.get('new', 0)} عملية\n")
        f.write(f"- **متطابقة**: {ops.get('match', 0)} عملية\n")
        f.write(f"- **يمكن إثراؤها**: {ops.get('enrich', 0)} عملية\n")
        f.write(f"- **بها تعارضات**: {ops.get('conflict', 0)} عملية\n\n")
        
        f.write("## 📱 الشاشات (Screens)\n\n")
        screens = results.get('screens', {})
        f.write(f"- **مشتركة**: {screens.get('common', 0)} شاشة\n")
        f.write(f"- **جديدة**: {screens.get('new', 0)} شاشة\n")
        f.write(f"- **تكرارات**: {screens.get('duplicates', 0)} شاشة\n\n")
        
        f.write("### فرص الإثراء:\n\n")
        enrich = screens.get('enrich_opportunities', {})
        for field, count in enrich.items():
            if count > 0:
                f.write(f"- **{field}**: {count} شاشة\n")
        f.write("\n")
        
        f.write("## 🔗 روابط Trace\n\n")
        trace = results.get('trace', {})
        f.write(f"- **مشتركة**: {trace.get('common', 0)} رابط\n")
        f.write(f"- **جديدة صالحة**: {trace.get('new_valid', 0)} رابط\n")
        f.write(f"- **جديدة غير صالحة**: {trace.get('new_invalid', 0)} رابط\n\n")
        
        f.write("## ⚠️ التناقضات\n\n")
        incons = results.get('inconsistencies', {})
        f.write(f"- **عدد المشاكل**: {incons.get('issues_count', 0)}\n\n")
        
        for issue in incons.get('issues', []):
            f.write(f"### {issue['issue_type']}\n")
            f.write(f"- **الخطورة**: {issue['severity']}\n")
            f.write(f"- **العناصر المتأثرة**: {issue['affected_count']}\n")
            f.write(f"- **التوصية**: {issue['recommendation']}\n\n")
        
        f.write("---\n\n")
        f.write("## ✅ التوصيات\n\n")
        f.write("### جاهز للتنفيذ (Low Risk):\n\n")
        
        total_enrich = sum(enrich.values())
        if total_enrich > 0:
            f.write(f"1. **إثراء الشاشات**: {total_enrich} فرصة إثراء\n")
            f.write("   - ScreenTitle, MainEndpoint, Role, RelatedService\n\n")
        
        if trace.get('new_valid', 0) > 0:
            f.write(f"2. **إضافة روابط Trace**: {trace.get('new_valid', 0)} رابط جديد\n\n")
        
        f.write("### يحتاج مراجعة (Medium Risk):\n\n")
        
        if ops.get('new', 0) > 0:
            f.write(f"1. **إضافة عمليات جديدة**: {ops.get('new', 0)} عملية\n\n")
        
        f.write("### يحتاج قرار بشري (High Risk):\n\n")
        
        if ops.get('conflict', 0) > 0:
            f.write(f"1. **حل التعارضات**: {ops.get('conflict', 0)} عملية\n")
            f.write("   - تعارض service_code (CONTROLPLANE vs GENERAL vs الخدمة الفعلية)\n\n")
        
        f.write("---\n\n")
        f.write("**الحالة**: التحليل مكتمل\n\n")
        f.write("**الخطوة التالية**: مراجعة التقارير واتخاذ قرار بشأن التنفيذ\n")
    
    print(f"\n💾 تم حفظ الملخص: {summary_file}")
    print(f"\n✅ التحليل مكتمل!\n")


# ==============================================================================
# البرنامج الرئيسي
# ==============================================================================

def main():
    """البرنامج الرئيسي"""
    print("\n" + "="*80)
    print("🚀 تحليل المجلد الخارجي: bthwani_dashboards_masters_full_exact")
    print("="*80)
    print("المرحلة 1: التحليل (5 مهام)")
    print("="*80)
    
    results = {}
    
    try:
        # TASK-001
        results['operations'] = task_001_compare_operations()
        
        # TASK-002 (يتضمن TASK-303)
        results['screens'] = task_002_compare_screens()
        
        # TASK-003
        results['trace'] = task_003_compare_trace()
        
        # TASK-004
        results['inconsistencies'] = task_004_check_inconsistencies()
        
        # الملخص النهائي
        generate_summary(results)
        
        print("\n" + "="*80)
        print("✅ المرحلة 1 مكتملة بنجاح!")
        print("="*80)
        print(f"\n📁 التقارير المُنتَجة:")
        print(f"   - reports/dashboards_operations_diff.csv")
        print(f"   - reports/dashboards_screens_diff.csv")
        print(f"   - reports/dashboards_screens_duplicates_detail.csv")
        print(f"   - reports/dashboards_trace_diff.csv")
        print(f"   - reports/dashboards_inconsistencies.md")
        print(f"   - reports/dashboards_analysis_summary.md")
        
        print(f"\n📖 للمراجعة:")
        print(f"   1. افتح: reports/dashboards_analysis_summary.md")
        print(f"   2. راجع التقارير التفصيلية")
        print(f"   3. قرر: هل تريد المتابعة للمرحلة 2 (الإثراء)؟")
        
    except Exception as e:
        print(f"\n❌ خطأ: {e}")
        import traceback
        traceback.print_exc()
        return 1
    
    return 0


if __name__ == '__main__':
    exit(main())

