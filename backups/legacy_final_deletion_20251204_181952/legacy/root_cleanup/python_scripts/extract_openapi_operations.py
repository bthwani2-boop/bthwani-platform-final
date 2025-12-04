#!/usr/bin/env python3
"""
استخراج جميع العمليات من ملفات OpenAPI
"""

import os
import re
import csv
import yaml
from pathlib import Path

def extract_from_openapi_file(file_path):
    """استخراج العمليات من ملف OpenAPI واحد"""
    operations = []

    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # البحث عن قسم paths
        paths_match = re.search(r'paths:\s*\n((?:\s+.*\n)*)', content, re.MULTILINE | re.DOTALL)
        if not paths_match:
            return operations

        paths_content = paths_match.group(1)

        # استخراج كل مسار وعملياته
        path_blocks = re.findall(r'\s+([\'"]?(/[^\'"\s]+)[\'"]?):\s*\n((?:\s+.*\n)*?)(?=\s+[\'"]?/\w|\s*$)', paths_content, re.MULTILINE)

        for path_block in path_blocks:
            path = path_block[1]
            operations_content = path_block[2]

            # استخراج العمليات من كل مسار
            method_matches = re.findall(r'\s+(get|post|put|patch|delete):\s*\n', operations_content, re.IGNORECASE)

            for method in method_matches:
                # استخراج operationId إذا وجد
                operation_id_match = re.search(r'operationId:\s*([^\s\n]+)', operations_content)
                operation_id = operation_id_match.group(1) if operation_id_match else ''

                # استخراج service tag من اسم الملف
                service_tag = get_service_from_file(file_path)

                operations.append({
                    'source_file': file_path,
                    'kind': 'OPENAPI',
                    'hub': 'BThwani Platform API',
                    'method': method.upper(),
                    'path': path,
                    'operation_id': operation_id if operation_id else generate_operation_id(path, method, service_tag),
                    'service_tag': service_tag
                })

    except Exception as e:
        print(f"Error processing {file_path}: {e}")

    return operations

def get_service_from_file(file_path):
    """استخراج اسم الخدمة من مسار الملف"""
    path_parts = Path(file_path).parts

    if 'services' in path_parts:
        services_index = path_parts.index('services')
        if services_index + 1 < len(path_parts):
            service_name = path_parts[services_index + 1]
            return service_name.replace('srv-', '').upper()

    if 'dashboards' in path_parts:
        return 'DASHBOARD'

    if 'oas' in path_parts:
        return 'MASTER_OPENAPI'

    return 'UNKNOWN'

def generate_operation_id(path, method, service):
    """إنشاء operation ID"""
    clean_path = re.sub(r'[{}]', '', path).replace('/', '_').replace('-', '_').strip('_')
    return f"{service.lower()}_{clean_path}_{method.lower()}"

def main():
    """الدالة الرئيسية"""
    all_operations = []

    # فحص ملفات OpenAPI في services
    print("Extracting from service OpenAPI files...")
    for openapi_file in Path('oas/services').rglob('*.yaml'):
        operations = extract_from_openapi_file(openapi_file)
        all_operations.extend(operations)
        print(f"Found {len(operations)} operations in {openapi_file.name}")

    # فحص ملفات OpenAPI في dashboards
    print("Extracting from dashboard OpenAPI files...")
    for openapi_file in Path('dashboards').rglob('*OpenAPI.yaml'):
        operations = extract_from_openapi_file(openapi_file)
        all_operations.extend(operations)
        print(f"Found {len(operations)} operations in {openapi_file.name}")

    # فحص الملف الرئيسي
    print("Extracting from master OpenAPI...")
    master_files = ['oas/Master_OpenAPI.yaml', 'registry/master-ops/Master_OpenAPI.yaml']
    for master_file in master_files:
        if os.path.exists(master_file):
            operations = extract_from_openapi_file(master_file)
            all_operations.extend(operations)
            print(f"Found {len(operations)} operations in {os.path.basename(master_file)}")

    print(f"\nTotal extracted operations: {len(all_operations)}")

    # حفظ النتائج
    with open('all_openapi_operations.csv', 'w', newline='', encoding='utf-8') as f:
        if all_operations:
            fieldnames = all_operations[0].keys()
            writer = csv.DictWriter(f, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(all_operations)

    # إحصائيات
    services = {}
    for op in all_operations:
        service = op['service_tag']
        services[service] = services.get(service, 0) + 1

    print("\nOperations by service:")
    for service, count in sorted(services.items(), key=lambda x: x[1], reverse=True):
        print("15")

if __name__ == '__main__':
    main()