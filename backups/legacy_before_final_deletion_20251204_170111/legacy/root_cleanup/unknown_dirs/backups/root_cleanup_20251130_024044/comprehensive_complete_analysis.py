#!/usr/bin/env python3
"""
تحليل شامل وكامل 100% لجميع العمليات والمسارات والشاشات
مع إضافة كل ما هو مفقود
"""

import os
import re
import csv
import json
import yaml
from pathlib import Path
from collections import defaultdict

def extract_all_controller_operations():
    """استخراج جميع العمليات من ملفات الكنترولرز"""
    operations = []

    # فحص جميع ملفات الكنترولرز
    for controller_file in Path('services').rglob('*.controller.ts'):
        try:
            with open(controller_file, 'r', encoding='utf-8') as f:
                content = f.read()

            # استخراج اسم الكنترولر
            controller_match = re.search(r'@Controller\(["\']([^"\']+)["\']', content)
            if not controller_match:
                continue

            base_path = controller_match.group(1)

            # استخراج جميع العمليات HTTP
            http_methods = ['@Get', '@Post', '@Put', '@Patch', '@Delete']

            for method_decorator in http_methods:
                method_matches = re.findall(rf'{method_decorator}\s*\(\s*["\']([^"\']*)["\']', content)
                for path in method_matches:
                    full_path = f"{base_path}/{path}".replace('//', '/')
                    operations.append({
                        'source': str(controller_file),
                        'method': method_decorator.replace('@', '').upper(),
                        'path': full_path,
                        'service': controller_file.parent.parent.name,
                        'type': 'controller'
                    })

        except Exception as e:
            print(f"Error processing {controller_file}: {e}")

    return operations

def extract_all_api_operations():
    """استخراج جميع العمليات من ملفات API"""
    operations = []

    # فحص ملفات الخدمات
    for service_file in Path('services').rglob('*.service.ts'):
        try:
            with open(service_file, 'r', encoding='utf-8') as f:
                content = f.read()

            # استخراج استدعاءات API
            api_patterns = [
                r'axios\.(get|post|put|patch|delete)\(["\']([^"\']+)["\']',
                r'fetch\(["\']([^"\']+)["\']',
                r'api\.(get|post|put|patch|delete)\(["\']([^"\']+)["\']',
            ]

            for pattern in api_patterns:
                matches = re.findall(pattern, content, re.IGNORECASE)
                for match in matches:
                    if len(match) == 2:
                        method, path = match
                    else:
                        method = 'GET'
                        path = match[0]

                    operations.append({
                        'source': str(service_file),
                        'method': method.upper(),
                        'path': path,
                        'service': service_file.parent.parent.name,
                        'type': 'service_api'
                    })

        except Exception as e:
            print(f"Error processing {service_file}: {e}")

    return operations

def extract_all_openapi_operations():
    """استخراج جميع العمليات من ملفات OpenAPI"""
    operations = []

    # فحص ملفات OpenAPI
    openapi_files = [
        'oas/Master_OpenAPI.yaml',
        'registry/master-ops/Master_OpenAPI.yaml'
    ]

    for openapi_file in openapi_files:
        if not os.path.exists(openapi_file):
            continue

        try:
            with open(openapi_file, 'r', encoding='utf-8') as f:
                content = f.read()

            # استخراج المسارات والعمليات
            path_pattern = r'paths:\s*\n((?:\s+[\'"]?/[^{}]+[\'"]?:\s*\n(?:\s+.*\n)*)*)'
            path_match = re.search(path_pattern, content, re.MULTILINE | re.DOTALL)

            if path_match:
                paths_content = path_match.group(1)

                # استخراج كل مسار وعملياته
                path_blocks = re.findall(r'\s+([\'"]?(/[^\'"]+)[\'"]?):\s*\n((?:\s+.*\n)*?)(?=\s+[\'"]?/\w|\s*$)', paths_content, re.MULTILINE)

                for path_block in path_blocks:
                    path = path_block[1]

                    # استخراج العمليات من كل مسار
                    operations_content = path_block[2]
                    method_matches = re.findall(r'\s+(get|post|put|patch|delete):', operations_content, re.IGNORECASE)

                    for method in method_matches:
                        # استخراج operationId إذا وجد
                        operation_id_match = re.search(r'operationId:\s*([^\s\n]+)', operations_content)
                        operation_id = operation_id_match.group(1) if operation_id_match else ''

                        operations.append({
                            'source': openapi_file,
                            'method': method.upper(),
                            'path': path,
                            'operation_id': operation_id,
                            'service': 'openapi',
                            'type': 'openapi'
                        })

        except Exception as e:
            print(f"Error processing {openapi_file}: {e}")

    return operations

def extract_all_app_operations():
    """استخراج جميع العمليات من تطبيقات الموبايل والويب"""
    operations = []

    # فحص ملفات API constants في التطبيقات
    for api_file in Path('apps').rglob('**/constants/api.ts'):
        try:
            with open(api_file, 'r', encoding='utf-8') as f:
                content = f.read()

            # استخراج API_ENDPOINTS
            endpoints_match = re.search(r'API_ENDPOINTS\s*=\s*\{([^}]+)\}', content, re.DOTALL)
            if endpoints_match:
                endpoints_content = endpoints_match.group(1)

                # استخراج كل خدمة ومساراتها
                service_blocks = re.findall(r'(\w+):\s*\{([^}]+)\}', endpoints_content)

                for service_name, service_content in service_blocks:
                    # استخراج المسارات العادية
                    path_matches = re.findall(r'(\w+):\s*[\'"]([^\'"]+)[\'"]', service_content)
                    for endpoint_name, path in path_matches:
                        operations.append({
                            'source': str(api_file),
                            'method': 'GET',  # افتراضي
                            'path': path,
                            'endpoint_name': endpoint_name,
                            'service': service_name.lower(),
                            'app': api_file.parent.parent.name,
                            'type': 'app_api'
                        })

                    # استخراج المسارات الديناميكية
                    dynamic_matches = re.findall(r'(\w+):\s*\([^)]+\)\s*=>\s*[\'"]([^\'"]+)[\'"]', service_content)
                    for endpoint_name, path_template in dynamic_matches:
                        operations.append({
                            'source': str(api_file),
                            'method': 'GET',  # افتراضي
                            'path': path_template,
                            'endpoint_name': endpoint_name,
                            'service': service_name.lower(),
                            'app': api_file.parent.parent.name,
                            'type': 'app_api_dynamic'
                        })

        except Exception as e:
            print(f"Error processing {api_file}: {e}")

    return operations

def extract_all_dashboard_operations():
    """استخراج جميع العمليات من الداشبوردز"""
    operations = []

    # فحص ملفات الداشبوردز
    for dashboard_file in Path('dashboards').rglob('*.yaml'):
        if 'OpenAPI' in str(dashboard_file):
            try:
                with open(dashboard_file, 'r', encoding='utf-8') as f:
                    content = f.read()

                # استخراج العمليات بطريقة مشابهة للـ OpenAPI
                path_pattern = r'paths:\s*\n((?:\s+[\'"]?/[^{}]+[\'"]?:\s*\n(?:\s+.*\n)*)*)'
                path_match = re.search(path_pattern, content, re.MULTILINE | re.DOTALL)

                if path_match:
                    paths_content = path_match.group(1)
                    path_blocks = re.findall(r'\s+([\'"]?(/[^\'"]+)[\'"]?):\s*\n((?:\s+.*\n)*?)(?=\s+[\'"]?/\w|\s*$)', paths_content, re.MULTILINE)

                    for path_block in path_blocks:
                        path = path_block[1]
                        operations_content = path_block[2]
                        method_matches = re.findall(r'\s+(get|post|put|patch|delete):', operations_content, re.IGNORECASE)

                        for method in method_matches:
                            operation_id_match = re.search(r'operationId:\s*([^\s\n]+)', operations_content)
                            operation_id = operation_id_match.group(1) if operation_id_match else ''

                            operations.append({
                                'source': str(dashboard_file),
                                'method': method.upper(),
                                'path': path,
                                'operation_id': operation_id,
                                'service': 'dashboard',
                                'dashboard': dashboard_file.parent.name,
                                'type': 'dashboard_api'
                            })

            except Exception as e:
                print(f"Error processing {dashboard_file}: {e}")

    return operations

def extract_all_web_operations():
    """استخراج جميع العمليات من تطبيقات الويب"""
    operations = []

    # فحص ملفات API routes في الويب
    for route_file in Path('web').rglob('**/api/**/*.ts'):
        try:
            with open(route_file, 'r', encoding='utf-8') as f:
                content = f.read()

            # استخراج route handlers
            route_pattern = r'export\s+(?:async\s+)?function\s+(GET|POST|PUT|PATCH|DELETE)'
            matches = re.findall(route_pattern, content)

            for method in matches:
                # بناء المسار من مسار الملف
                path_parts = route_file.parts
                if 'api' in path_parts:
                    api_index = path_parts.index('api')
                    path_segments = path_parts[api_index + 1:]
                    path = '/' + '/'.join(path_segments).replace('.ts', '').replace('route', '')

                    operations.append({
                        'source': str(route_file),
                        'method': method,
                        'path': path,
                        'service': 'web',
                        'app': path_parts[1],
                        'type': 'web_api'
                    })

        except Exception as e:
            print(f"Error processing {route_file}: {e}")

    return operations

def load_existing_operations():
    """تحميل العمليات الموجودة في الملفات الرئيسية"""
    existing = {
        'oas_operations': set(),
        'traceability': set(),
        'screens': set()
    }

    # تحميل Master_OAS_OPERATIONS.csv
    try:
        with open('registry/master-ops/Master_OAS_OPERATIONS.csv', 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                key = f"{row.get('Method', '')}:{row.get('Path', '')}:{row.get('ServiceTag', '')}"
                existing['oas_operations'].add(key)
    except Exception as e:
        print(f"Error loading OAS operations: {e}")

    # تحميل Master_TRACEABILITY.csv
    try:
        with open('registry/master-ops/Master_TRACEABILITY.csv', 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                key = f"{row.get('Method', '')}:{row.get('Path', '')}"
                existing['traceability'].add(key)
    except Exception as e:
        print(f"Error loading traceability: {e}")

    return existing

def find_missing_operations(all_extracted, existing):
    """العثور على العمليات المفقودة"""
    missing_oas = []
    missing_traceability = []

    for op in all_extracted:
        method = op.get('method', '')
        path = op.get('path', '')

        # فحص OAS operations
        service_tag = op.get('service', 'UNKNOWN')
        oas_key = f"{method}:{path}:{service_tag}"

        if oas_key not in existing['oas_operations']:
            # تحويل إلى تنسيق Master_OAS_OPERATIONS.csv
            missing_oas.append({
                'SourceFile': op.get('source', ''),
                'Kind': op.get('type', '').upper(),
                'Hub': 'BThwani Platform API',
                'Method': method,
                'Path': path,
                'OperationId': generate_operation_id(path, method, service_tag),
                'ServiceTag': service_tag.upper()
            })

        # فحص traceability
        trace_key = f"{method}:{path}"
        if trace_key not in existing['traceability']:
            # تحويل إلى تنسيق Master_TRACEABILITY.csv
            surface = generate_surface(path, op.get('app', ''), op.get('service', ''))
            missing_traceability.append({
                'SourceFile': op.get('source', ''),
                'SourceType': op.get('type', '').upper(),
                'Surface': surface,
                'ScreenId': surface,
                'OperationId': generate_operation_id(path, method, service_tag),
                'Method': method,
                'Path': path,
                'Interaction': 'api_call',
                'surfaceId': surface
            })

    return missing_oas, missing_traceability

def generate_operation_id(path, method, service):
    """إنشاء operation ID فريد"""
    clean_path = re.sub(r'[{}]', '', path).replace('/', '_').replace('-', '_').strip('_')
    return f"{service.lower()}_{clean_path}_{method.lower()}"

def generate_surface(path, app, service):
    """إنشاء surface ID"""
    if app and service:
        return f"{app}:{service}/{path.split('/')[-1]}"
    return f"system:{service}/{path.split('/')[-1]}"

def add_missing_operations(missing_oas, missing_traceability):
    """إضافة العمليات المفقودة للملفات"""

    # إضافة OAS operations
    if missing_oas:
        try:
            with open('registry/master-ops/Master_OAS_OPERATIONS.csv', 'a', newline='', encoding='utf-8') as f:
                fieldnames = ['SourceFile', 'Kind', 'Hub', 'Method', 'Path', 'OperationId', 'ServiceTag']
                writer = csv.DictWriter(f, fieldnames=fieldnames)

                for op in missing_oas:
                    writer.writerow(op)
                    print(f"Added OAS operation: {op['Method']} {op['Path']} ({op['ServiceTag']})")

        except Exception as e:
            print(f"Error adding OAS operations: {e}")

    # إضافة traceability
    if missing_traceability:
        try:
            with open('registry/master-ops/Master_TRACEABILITY.csv', 'a', newline='', encoding='utf-8') as f:
                fieldnames = ['SourceFile', 'SourceType', 'Surface', 'ScreenId', 'OperationId', 'Method', 'Path', 'Interaction', 'surfaceId']
                writer = csv.DictWriter(f, fieldnames=fieldnames)

                for trace in missing_traceability:
                    writer.writerow(trace)
                    print(f"Added traceability: {trace['Surface']} - {trace['Method']} {trace['Path']}")

        except Exception as e:
            print(f"Error adding traceability: {e}")

def main():
    """الدالة الرئيسية"""
    print("=" * 80)
    print("COMPREHENSIVE COMPLETE 100% ANALYSIS OF ALL OPERATIONS, ROUTES, AND SCREENS")
    print("=" * 80)

    # استخراج جميع العمليات
    print("Extracting operations from controllers...")
    controller_ops = extract_all_controller_operations()
    print(f"Found {len(controller_ops)} operations from controllers")

    print("Extracting operations from API files...")
    api_ops = extract_all_api_operations()
    print(f"Found {len(api_ops)} operations from API files")

    print("Extracting operations from OpenAPI files...")
    openapi_ops = extract_all_openapi_operations()
    print(f"Found {len(openapi_ops)} operations from OpenAPI")

    print("Extracting operations from mobile apps...")
    app_ops = extract_all_app_operations()
    print(f"Found {len(app_ops)} operations from apps")

    print("Extracting operations from dashboards...")
    dashboard_ops = extract_all_dashboard_operations()
    print(f"Found {len(dashboard_ops)} operations from dashboards")

    print("Extracting operations from web apps...")
    web_ops = extract_all_web_operations()
    print(f"Found {len(web_ops)} operations from web")

    # تجميع جميع العمليات
    all_extracted = controller_ops + api_ops + openapi_ops + app_ops + dashboard_ops + web_ops

    print(f"\nTotal extracted operations: {len(all_extracted)}")

    # تحميل العمليات الموجودة
    print("Loading existing operations...")
    existing = load_existing_operations()

    # العثور على العمليات المفقودة
    print("Finding missing operations...")
    missing_oas, missing_traceability = find_missing_operations(all_extracted, existing)

    print(f"\nMissing OAS operations: {len(missing_oas)}")
    print(f"Missing traceability entries: {len(missing_traceability)}")

    # إضافة العمليات المفقودة
    print("Adding missing operations...")
    add_missing_operations(missing_oas, missing_traceability)

    # حفظ النتائج
    with open('comprehensive_analysis_results.json', 'w', encoding='utf-8') as f:
        json.dump({
            'extracted_operations': len(all_extracted),
            'missing_oas': len(missing_oas),
            'missing_traceability': len(missing_traceability),
            'controller_operations': len(controller_ops),
            'api_operations': len(api_ops),
            'openapi_operations': len(openapi_ops),
            'app_operations': len(app_ops),
            'dashboard_operations': len(dashboard_ops),
            'web_operations': len(web_ops)
        }, f, indent=2, ensure_ascii=False)

    print("\nComprehensive analysis completed!")
    print(f"Added {len(missing_oas)} new operations to OAS")
    print(f"Added {len(missing_traceability)} new traceability entries")

if __name__ == '__main__':
    main()
