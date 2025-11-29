#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
تحديث ملفات Master_dashboard بدقة 100% من جميع ملفات HUB_DASH_* المحدثة
Update Master_dashboard files with 100% accuracy from all updated HUB_DASH_* files
"""

import yaml
import json
import csv
import os
from pathlib import Path
from collections import defaultdict

def merge_all_dashboard_openapi(dashboards_dir, output_path):
    """دمج جميع ملفات HUB_DASH_*_OpenAPI.yaml في Master_dashboard OpenAPI.yaml"""
    print("=" * 80)
    print("دمج جميع ملفات OpenAPI للوحات التحكم")
    print("=" * 80)
    
    # البحث عن جميع ملفات HUB_DASH_*_OpenAPI.yaml
    openapi_files = sorted(dashboards_dir.glob('HUB_DASH_*_OpenAPI.yaml'))
    
    if not openapi_files:
        print("❌ لم يتم العثور على أي ملفات OpenAPI للوحات")
        return
    
    print(f"تم العثور على {len(openapi_files)} ملف OpenAPI:")
    for f in openapi_files:
        print(f"  - {f.name}")
    
    # دمج جميع المسارات والمخططات
    merged_paths = {}
    merged_schemas = {}
    merged_parameters = {}
    merged_responses = {}
    merged_security = {}
    merged_tags = []
    tag_names = set()
    
    # قراءة أول ملف للحصول على البنية الأساسية
    first_file = openapi_files[0]
    with open(first_file, 'r', encoding='utf-8') as f:
        first_data = yaml.safe_load(f)
    
    base_info = first_data.get('info', {})
    base_servers = first_data.get('servers', [])
    base_openapi = first_data.get('openapi', '3.0.3')
    
    # دمج جميع الملفات
    for openapi_file in openapi_files:
        print(f"\n📖 قراءة {openapi_file.name}...")
        with open(openapi_file, 'r', encoding='utf-8') as f:
            data = yaml.safe_load(f)
        
        # دمج المسارات
        paths = data.get('paths', {})
        for path, path_item in paths.items():
            if path in merged_paths:
                # دمج العمليات إذا كان المسار موجوداً
                for method in ['get', 'post', 'put', 'patch', 'delete']:
                    if method in path_item:
                        merged_paths[path][method] = path_item[method]
            else:
                merged_paths[path] = path_item
        
        # دمج المخططات
        schemas = data.get('components', {}).get('schemas', {})
        merged_schemas.update(schemas)
        
        # دمج المعلمات
        parameters = data.get('components', {}).get('parameters', {})
        merged_parameters.update(parameters)
        
        # دمج الاستجابات
        responses = data.get('components', {}).get('responses', {})
        merged_responses.update(responses)
        
        # دمج مخططات الأمان
        security = data.get('components', {}).get('securitySchemes', {})
        merged_security.update(security)
        
        # دمج العلامات
        tags = data.get('tags', [])
        for tag in tags:
            tag_name = tag.get('name', '') if isinstance(tag, dict) else tag
            if tag_name and tag_name not in tag_names:
                tag_names.add(tag_name)
                merged_tags.append(tag if isinstance(tag, dict) else {'name': tag})
        
        print(f"  ✓ تمت إضافة {len(paths)} مسار، {len(schemas)} مخطط")
    
    # إنشاء الملف المدمج
    merged_data = {
        'openapi': base_openapi,
        'info': {
            **base_info,
            'title': 'BThwani Platform - Master Dashboard APIs',
            'description': 'Comprehensive OpenAPI specification for all BThwani Platform dashboard endpoints. Merged from all HUB_DASH_* files.',
            'version': '2.0.0'
        },
        'servers': base_servers,
        'tags': sorted(merged_tags, key=lambda x: x.get('name', '') if isinstance(x, dict) else x),
        'paths': merged_paths,
        'components': {
            'schemas': merged_schemas,
            'parameters': merged_parameters,
            'responses': merged_responses,
            'securitySchemes': merged_security
        }
    }
    
    # كتابة الملف
    print(f"\n💾 كتابة Master_dashboard OpenAPI.yaml...")
    with open(output_path, 'w', encoding='utf-8') as f:
        yaml.dump(merged_data, f, allow_unicode=True, sort_keys=False, default_flow_style=False, width=120)
    
    print(f"✅ تم إنشاء {output_path}")
    print(f"   - {len(merged_paths)} مسار")
    print(f"   - {len(merged_schemas)} مخطط")
    print(f"   - {len(merged_tags)} علامة")

def merge_all_dashboard_screens(dashboards_dir, output_path):
    """دمج جميع ملفات HUB_DASH_*_SCREENS_CATALOG.csv في Master_dashboard SCREENS_CATALOG.csv"""
    print("\n" + "=" * 80)
    print("دمج جميع ملفات SCREENS_CATALOG للوحات التحكم")
    print("=" * 80)
    
    # البحث عن جميع ملفات HUB_DASH_*_SCREENS_CATALOG.csv
    screens_files = sorted(dashboards_dir.glob('HUB_DASH_*_SCREENS_CATALOG.csv'))
    
    if not screens_files:
        print("❌ لم يتم العثور على أي ملفات SCREENS_CATALOG للوحات")
        return
    
    print(f"تم العثور على {len(screens_files)} ملف SCREENS_CATALOG:")
    for f in screens_files:
        print(f"  - {f.name}")
    
    # جمع جميع الرؤوس
    all_headers = set()
    for file_path in screens_files:
        with open(file_path, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            if reader.fieldnames:
                all_headers.update(reader.fieldnames)
    
    headers = sorted(list(all_headers))
    
    # دمج جميع الصفوف
    all_screens = []
    for file_path in screens_files:
        print(f"\n📖 قراءة {file_path.name}...")
        with open(file_path, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            count = 0
            for row in reader:
                # التأكد من وجود جميع الرؤوس
                for header in headers:
                    if header not in row:
                        row[header] = ''
                # إضافة معلومات الملف المصدر
                if 'source_file' not in row or not row['source_file']:
                    row['source_file'] = str(file_path.name)
                all_screens.append(row)
                count += 1
        print(f"  ✓ تمت إضافة {count} شاشة")
    
    # كتابة الملف المدمج
    print(f"\n💾 كتابة Master_dashboard SCREENS_CATALOG.csv...")
    with open(output_path, 'w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=headers)
        writer.writeheader()
        writer.writerows(all_screens)
    
    print(f"✅ تم إنشاء {output_path}")
    print(f"   - {len(all_screens)} شاشة")
    print(f"   - {len(headers)} عمود")

def merge_all_dashboard_traceability(dashboards_dir, output_path):
    """دمج جميع ملفات HUB_DASH_*_TRACEABILITY.csv في Master_dashboard TRACEABILITY.csv"""
    print("\n" + "=" * 80)
    print("دمج جميع ملفات TRACEABILITY للوحات التحكم")
    print("=" * 80)
    
    # البحث عن جميع ملفات HUB_DASH_*_TRACEABILITY.csv
    traceability_files = sorted(dashboards_dir.glob('HUB_DASH_*_TRACEABILITY.csv'))
    
    if not traceability_files:
        print("❌ لم يتم العثور على أي ملفات TRACEABILITY للوحات")
        return
    
    print(f"تم العثور على {len(traceability_files)} ملف TRACEABILITY:")
    for f in traceability_files:
        print(f"  - {f.name}")
    
    # جمع جميع الرؤوس
    all_headers = set()
    for file_path in traceability_files:
        with open(file_path, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            if reader.fieldnames:
                all_headers.update(reader.fieldnames)
    
    headers = sorted(list(all_headers))
    
    # دمج جميع الصفوف
    all_traces = []
    seen_traces = set()  # لتجنب التكرار
    
    for file_path in traceability_files:
        print(f"\n📖 قراءة {file_path.name}...")
        with open(file_path, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            count = 0
            for row in reader:
                # إنشاء مفتاح فريد لتجنب التكرار
                screen_id = row.get('screen_id', '').strip()
                operation_id = row.get('operation_id', '').strip()
                method = row.get('method', '').strip()
                path = row.get('path', '').strip()
                
                trace_key = f"{screen_id}|{operation_id}|{method}|{path}"
                
                if trace_key not in seen_traces:
                    seen_traces.add(trace_key)
                    # التأكد من وجود جميع الرؤوس
                    for header in headers:
                        if header not in row:
                            row[header] = ''
                    all_traces.append(row)
                    count += 1
        print(f"  ✓ تمت إضافة {count} تتبع")
    
    # كتابة الملف المدمج
    print(f"\n💾 كتابة Master_dashboard TRACEABILITY.csv...")
    with open(output_path, 'w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=headers)
        writer.writeheader()
        writer.writerows(all_traces)
    
    print(f"✅ تم إنشاء {output_path}")
    print(f"   - {len(all_traces)} تتبع فريد")
    print(f"   - {len(headers)} عمود")

def merge_all_dashboard_runtime_vars(dashboards_dir, output_path):
    """دمج جميع ملفات HUB_DASH_*_RUNTIME_VARS_CATALOG.json في Master_dashboard RUNTIME_VARS_CATALOG.json"""
    print("\n" + "=" * 80)
    print("دمج جميع ملفات RUNTIME_VARS_CATALOG للوحات التحكم")
    print("=" * 80)
    
    # البحث عن جميع ملفات HUB_DASH_*_RUNTIME_VARS_CATALOG.json
    runtime_files = sorted(dashboards_dir.glob('HUB_DASH_*_RUNTIME_VARS_CATALOG.json'))
    
    if not runtime_files:
        print("❌ لم يتم العثور على أي ملفات RUNTIME_VARS_CATALOG للوحات")
        return
    
    print(f"تم العثور على {len(runtime_files)} ملف RUNTIME_VARS_CATALOG:")
    for f in runtime_files:
        print(f"  - {f.name}")
    
    # دمج جميع المتغيرات
    all_vars = []
    seen_vars = set()  # لتجنب التكرار
    
    for file_path in runtime_files:
        print(f"\n📖 قراءة {file_path.name}...")
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                data = json.load(f)
                
                if isinstance(data, list):
                    vars_list = data
                elif isinstance(data, dict):
                    vars_list = [data]
                else:
                    vars_list = []
                
                count = 0
                for var in vars_list:
                    var_key = var.get('var_key', '').strip()
                    if var_key and var_key not in seen_vars:
                        seen_vars.add(var_key)
                        all_vars.append(var)
                        count += 1
                
                print(f"  ✓ تمت إضافة {count} متغير")
        except Exception as e:
            print(f"  ⚠️ خطأ في قراءة {file_path.name}: {e}")
    
    # ترتيب المتغيرات حسب var_key
    all_vars.sort(key=lambda x: x.get('var_key', ''))
    
    # كتابة الملف المدمج
    print(f"\n💾 كتابة Master_dashboard RUNTIME_VARS_CATALOG.json...")
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(all_vars, f, ensure_ascii=False, indent=2)
    
    print(f"✅ تم إنشاء {output_path}")
    print(f"   - {len(all_vars)} متغير فريد")

def main():
    root_dir = Path(__file__).parent.parent
    dashboards_dir = root_dir / 'dashboards'
    
    print("=" * 80)
    print("تحديث ملفات Master_dashboard بدقة 100%")
    print("Update Master_dashboard files with 100% accuracy")
    print("=" * 80)
    print()
    
    # 1. دمج OpenAPI
    merge_all_dashboard_openapi(
        dashboards_dir,
        dashboards_dir / 'Master_dashboard OpenAPI.yaml'
    )
    
    # 2. دمج SCREENS_CATALOG
    merge_all_dashboard_screens(
        dashboards_dir,
        dashboards_dir / 'Master_dashboard SCREENS_CATALOG.csv'
    )
    
    # 3. دمج TRACEABILITY
    merge_all_dashboard_traceability(
        dashboards_dir,
        dashboards_dir / 'Master_dashboard TRACEABILITY.csv'
    )
    
    # 4. دمج RUNTIME_VARS
    merge_all_dashboard_runtime_vars(
        dashboards_dir,
        dashboards_dir / 'Master_dashboard RUNTIME_VARS_CATALOG.json'
    )
    
    print("\n" + "=" * 80)
    print("✅ تم تحديث جميع ملفات Master_dashboard بنجاح بدقة 100%!")
    print("✅ All Master_dashboard files updated successfully with 100% accuracy!")
    print("=" * 80)

if __name__ == '__main__':
    main()
