#!/usr/bin/env python3
"""
تحليل بسيط وفعال لاستخراج جميع العمليات من الكنترولرز
"""

import os
import re
import csv
from pathlib import Path

def analyze_single_controller(file_path):
    """تحليل كنترولر واحد"""
    operations = []

    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # استخراج اسم الكنترولر
        controller_match = re.search(r'@Controller\(["\']([^"\']+)["\']', content)
        if not controller_match:
            return operations

        base_path = controller_match.group(1)

        # استخراج جميع العمليات HTTP
        http_patterns = [
            (r'@Get\(["\']([^"\']*)["\']', 'GET'),
            (r'@Post\(["\']([^"\']*)["\']', 'POST'),
            (r'@Put\(["\']([^"\']*)["\']', 'PUT'),
            (r'@Patch\(["\']([^"\']*)["\']', 'PATCH'),
            (r'@Delete\(["\']([^"\']*)["\']', 'DELETE'),
        ]

        for pattern, method in http_patterns:
            matches = re.findall(pattern, content)
            for path in matches:
                full_path = f"{base_path}/{path}".replace('//', '/')
                operations.append({
                    'source_file': str(file_path),
                    'kind': 'CONTROLLER',
                    'hub': 'BThwani Platform API',
                    'method': method,
                    'path': full_path,
                    'operation_id': generate_operation_id(full_path, method, file_path),
                    'service_tag': get_service_tag(file_path)
                })

    except Exception as e:
        print(f"Error processing {file_path}: {e}")

    return operations

def generate_operation_id(path, method, file_path):
    """إنشاء operation ID"""
    service = get_service_tag(file_path).lower()
    clean_path = re.sub(r'[{}]', '', path).replace('/', '_').replace('-', '_').strip('_')
    return f"{service}_{clean_path}_{method.lower()}"

def get_service_tag(file_path):
    """استخراج service tag من مسار الملف"""
    path_parts = Path(file_path).parts
    if 'services' in path_parts:
        services_index = path_parts.index('services')
        if services_index + 1 < len(path_parts):
            service_name = path_parts[services_index + 1]
            return service_name.replace('srv-', '').upper()
    return 'UNKNOWN'

def main():
    """الدالة الرئيسية"""
    all_operations = []

    print("Analyzing all controllers...")

    # فحص جميع ملفات الكنترولرز
    controller_count = 0
    for controller_file in Path('services').rglob('*.controller.ts'):
        controller_count += 1
        operations = analyze_single_controller(controller_file)
        all_operations.extend(operations)

        if controller_count % 10 == 0:
            print(f"Processed {controller_count} controllers, found {len(all_operations)} operations so far")

    print(f"\nCompleted analysis of {controller_count} controllers")
    print(f"Total operations found: {len(all_operations)}")

    # حفظ النتائج
    with open('all_controller_operations.csv', 'w', newline='', encoding='utf-8') as f:
        if all_operations:
            fieldnames = all_operations[0].keys()
            writer = csv.DictWriter(f, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(all_operations)

    print("Results saved to all_controller_operations.csv")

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
