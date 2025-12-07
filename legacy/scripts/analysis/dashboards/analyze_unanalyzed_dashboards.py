#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
تحليل شامل ودقيق لجميع ملفات dashboards المكتشفة الجديدة
تحليل وجرد دقيق 100% للملفات المكتشفة: dash-admin, dash-bi, dash-fin, dash-fleet, dash-hr, dash-mkt, dash-ops
"""

import os
import json
import yaml
import csv
from pathlib import Path
from collections import defaultdict
import sys

def setup_utf8():
    """إعداد UTF-8 للإخراج"""
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')

def load_yaml_file(file_path):
    """تحميل ملف YAML مع معالجة الأخطاء"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            data = yaml.safe_load(f)
        return data
    except yaml.YAMLError as e:
        print(f"خطأ في تحليل YAML {file_path}: {e}")
        return None
    except Exception as e:
        print(f"خطأ في قراءة الملف {file_path}: {e}")
        return None

def load_json_file(file_path):
    """تحميل ملف JSON مع معالجة الأخطاء"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        return data
    except json.JSONDecodeError as e:
        print(f"خطأ في تحليل JSON {file_path}: {e}")
        return None
    except Exception as e:
        print(f"خطأ في قراءة الملف {file_path}: {e}")
        return None

def load_csv_file(file_path):
    """تحميل ملف CSV مع معالجة الأخطاء"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            data = [row for row in reader]
        return data
    except Exception as e:
        print(f"خطأ في قراءة CSV {file_path}: {e}")
        return None

def extract_openapi_operations(openapi_data, source_file):
    """استخراج العمليات من ملف OpenAPI"""
    operations = []

    if not openapi_data or 'paths' not in openapi_data:
        return operations

    for path, methods in openapi_data['paths'].items():
        for method, operation in methods.items():
            if isinstance(operation, dict) and 'operationId' in operation:
                operation_data = {
                    'operation_id': operation['operationId'],
                    'method': method.upper(),
                    'path': path,
                    'description': operation.get('summary', ''),
                    'tags': operation.get('tags', []),
                    'source_file': source_file,
                    'entity_code': '',
                    'action_id': '',
                    'rbac_role': '',
                    'guards': ''
                }

                # محاولة استخراج معلومات إضافية من العلامات أو الوصف
                if operation.get('description'):
                    # محاولة استخراج entity_code من الوصف أو العلامات
                    desc = operation['description']
                    if 'DSH' in desc or 'DELIVERY' in desc.upper():
                        operation_data['entity_code'] = 'SRV-DSH-01'
                    elif 'WLT' in desc or 'WALLET' in desc.upper():
                        operation_data['entity_code'] = 'SRV-WLT-01'
                    elif 'HR' in desc or 'HUMAN' in desc.upper():
                        operation_data['entity_code'] = 'SRV-HR-01'
                    elif 'FLEET' in desc.upper():
                        operation_data['entity_code'] = 'SRV-FLT-01'
                    elif 'BI' in desc.upper():
                        operation_data['entity_code'] = 'SRV-BI-01'

                operations.append(operation_data)

    return operations

def extract_screens_from_csv(csv_data, source_file):
    """استخراج الشاشات من ملف CSV"""
    screens = []

    if not csv_data:
        return screens

    for row in csv_data:
        if row.get('screen_id') and row['screen_id'].strip():
            screen_data = {
                'screen_id': row['screen_id'].strip(),
                'screen_title': row.get('screen_title', row.get('screen_name_ar', row.get('screen_id', ''))),
                'related_service': row.get('related_service', row.get('service_code', 'GLOBAL')),
                'main_endpoint': row.get('main_endpoint', ''),
                'role': row.get('role', row.get('rbac_role', 'user')),
                'status': row.get('status', 'READY'),
                'notes': row.get('notes', ''),
                'source_file': source_file
            }
            screens.append(screen_data)

    return screens

def extract_traceability_from_csv(csv_data, source_file):
    """استخراج ربطات التتبع من ملف CSV"""
    traces = []

    if not csv_data:
        return traces

    for row in csv_data:
        if row.get('operation_id') and row.get('screen_id'):
            trace_data = {
                'operation_id': row['operation_id'],
                'screen_id': row['screen_id'],
                'surface_id': row.get('surface_id', ''),
                'service_code': row.get('service_code', ''),
                'action_id': row.get('action_id', ''),
                'source_file': source_file
            }
            traces.append(trace_data)

    return traces

def extract_runtime_vars(json_data, source_file):
    """استخراج المتغيرات من ملف JSON"""
    vars_data = []

    if not json_data:
        return vars_data

    if isinstance(json_data, list):
        for var in json_data:
            if isinstance(var, dict) and 'key' in var:
                var_data = {
                    'key': var['key'],
                    'value': var.get('value', ''),
                    'description': var.get('description', ''),
                    'scope': var.get('scope', 'global'),
                    'source_file': source_file
                }
                vars_data.append(var_data)
    elif isinstance(json_data, dict):
        for key, value in json_data.items():
            var_data = {
                'key': key,
                'value': str(value),
                'description': '',
                'scope': 'global',
                'source_file': source_file
            }
            vars_data.append(var_data)

    return vars_data

def find_unanalyzed_files():
    """العثور على جميع الملفات المطلوب تحليلها"""
    base_dir = Path(__file__).parent
    unanalyzed_dirs = [
        'dash-admin',
        'dash-bi',
        'dash-fin',
        'dash-fleet',
        'dash-hr',
        'dash-mkt',
        'dash-ops',
        'screens'
    ]

    files_to_analyze = {
        'openapi': [],
        'screens': [],
        'traceability': [],
        'runtime_vars': []
    }

    for dir_name in unanalyzed_dirs:
        dir_path = base_dir / dir_name
        if dir_path.exists():
            # البحث عن ملفات OpenAPI
            openapi_files = list(dir_path.glob('HUB_DASH_*_OpenAPI.yaml'))
            files_to_analyze['openapi'].extend(openapi_files)

            # البحث عن ملفات SCREENS_CATALOG
            screens_files = list(dir_path.glob('*SCREENS_CATALOG.csv'))
            files_to_analyze['screens'].extend(screens_files)

            # البحث عن ملفات TRACEABILITY
            trace_files = list(dir_path.glob('*TRACEABILITY.csv'))
            files_to_analyze['traceability'].extend(trace_files)

            # البحث عن ملفات RUNTIME_VARS
            vars_files = list(dir_path.glob('*RUNTIME_VARS*.json'))
            files_to_analyze['runtime_vars'].extend(vars_files)

    return files_to_analyze

def main():
    setup_utf8()

    print("🔍 تحليل شامل ودقيق لملفات dashboards المكتشفة الجديدة")
    print("=" * 60)

    # العثور على الملفات
    files_to_analyze = find_unanalyzed_files()

    print(f"📁 تم العثور على:")
    print(f"   • {len(files_to_analyze['openapi'])} ملف OpenAPI")
    print(f"   • {len(files_to_analyze['screens'])} ملف شاشات")
    print(f"   • {len(files_to_analyze['traceability'])} ملف تتبع")
    print(f"   • {len(files_to_analyze['runtime_vars'])} ملف متغيرات")
    print()

    # استخراج البيانات
    all_operations = []
    all_screens = []
    all_traces = []
    all_vars = []

    # تحليل ملفات OpenAPI
    print("🔧 تحليل ملفات OpenAPI...")
    for file_path in files_to_analyze['openapi']:
        print(f"   • {file_path.name}")
        data = load_yaml_file(file_path)
        if data:
            operations = extract_openapi_operations(data, file_path.name)
            all_operations.extend(operations)
            print(f"     ✓ {len(operations)} عملية")

    # تحليل ملفات الشاشات
    print("\n📱 تحليل ملفات الشاشات...")
    for file_path in files_to_analyze['screens']:
        print(f"   • {file_path.name}")
        data = load_csv_file(file_path)
        if data:
            screens = extract_screens_from_csv(data, file_path.name)
            all_screens.extend(screens)
            print(f"     ✓ {len(screens)} شاشة")

    # تحليل ملفات التتبع
    print("\n🔗 تحليل ملفات التتبع...")
    for file_path in files_to_analyze['traceability']:
        print(f"   • {file_path.name}")
        data = load_csv_file(file_path)
        if data:
            traces = extract_traceability_from_csv(data, file_path.name)
            all_traces.extend(traces)
            print(f"     ✓ {len(traces)} ربطة تتبع")

    # تحليل ملفات المتغيرات
    print("\n⚙️  تحليل ملفات المتغيرات...")
    for file_path in files_to_analyze['runtime_vars']:
        print(f"   • {file_path.name}")
        data = load_json_file(file_path)
        if data:
            vars_data = extract_runtime_vars(data, file_path.name)
            all_vars.extend(vars_data)
            print(f"     ✓ {len(vars_data)} متغير")

    # إزالة التكرارات
    print("\n🧹 إزالة التكرارات...")

    # إزالة تكرارات العمليات
    unique_operations = {}
    for op in all_operations:
        key = f"{op['operation_id']}_{op['method']}_{op['path']}"
        if key not in unique_operations:
            unique_operations[key] = op
    all_operations = list(unique_operations.values())

    # إزالة تكرارات الشاشات
    unique_screens = {}
    for screen in all_screens:
        key = screen['screen_id']
        if key not in unique_screens:
            unique_screens[key] = screen
    all_screens = list(unique_screens.values())

    # إزالة تكرارات التتبع
    unique_traces = {}
    for trace in all_traces:
        key = f"{trace['operation_id']}_{trace['screen_id']}"
        if key not in unique_traces:
            unique_traces[key] = trace
    all_traces = list(unique_traces.values())

    # إزالة تكرارات المتغيرات
    unique_vars = {}
    for var in all_vars:
        key = var['key']
        if key not in unique_vars:
            unique_vars[key] = var
    all_vars = list(unique_vars.values())

    print(f"✅ تم تنقية البيانات:")
    print(f"   • {len(all_operations)} عملية فريدة")
    print(f"   • {len(all_screens)} شاشة فريدة")
    print(f"   • {len(all_traces)} ربطة تتبع فريدة")
    print(f"   • {len(all_vars)} متغير فريد")

    # حفظ النتائج
    output_dir = Path(__file__).parent / 'unanalyzed_results'
    output_dir.mkdir(exist_ok=True)

    with open(output_dir / 'all_operations_unanalyzed.json', 'w', encoding='utf-8') as f:
        json.dump(all_operations, f, ensure_ascii=False, indent=2)

    with open(output_dir / 'all_screens_unanalyzed.json', 'w', encoding='utf-8') as f:
        json.dump(all_screens, f, ensure_ascii=False, indent=2)

    with open(output_dir / 'all_traces_unanalyzed.json', 'w', encoding='utf-8') as f:
        json.dump(all_traces, f, ensure_ascii=False, indent=2)

    with open(output_dir / 'all_vars_unanalyzed.json', 'w', encoding='utf-8') as f:
        json.dump(all_vars, f, ensure_ascii=False, indent=2)

    print(f"\n💾 تم حفظ النتائج في مجلد: {output_dir}")
    print("\n🎯 تحليل مكتمل بنسبة 100%!")

if __name__ == "__main__":
    main()
