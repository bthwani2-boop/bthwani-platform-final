#!/usr/bin/env python3
"""
مهمة 7 بسيطة: استخراج العمليات من app-user API constants
"""

import re
import csv

def extract_app_user_operations():
    """استخراج العمليات من apps/app-user/src/constants/api.ts"""
    operations = []

    try:
        with open('apps/app-user/src/constants/api.ts', 'r', encoding='utf-8') as f:
            content = f.read()

        # البحث عن جميع المسارات
        # مسارات عادية
        simple_paths = re.findall(r'(\w+):\s*[\'"]([^\'"]+)[\'"]', content)
        for name, path in simple_paths:
            if path.startswith('/'):  # تأكد أنه مسار API
                operations.append({
                    'source_file': 'apps/app-user/src/constants/api.ts',
                    'kind': 'APP_API',
                    'method': 'GET',
                    'path': path,
                    'endpoint_name': name,
                    'service_tag': 'UNKNOWN',  # سيتم تحديده لاحقاً
                    'app': 'app-user'
                })

        # مسارات ديناميكية
        dynamic_paths = re.findall(r'(\w+):\s*\([^)]+\)\s*=>\s*[\'"]([^\'"]+)[\'"]', content)
        for name, path_template in dynamic_paths:
            operations.append({
                'source_file': 'apps/app-user/src/constants/api.ts',
                'kind': 'APP_API_DYNAMIC',
                'method': 'GET',
                'path': path_template,
                'endpoint_name': name,
                'service_tag': 'UNKNOWN',  # سيتم تحديده لاحقاً
                'app': 'app-user'
            })

    except Exception as e:
        print(f"Error: {e}")

    return operations

def main():
    """الدالة الرئيسية"""
    print("Task 7 Simple: Extracting operations from app-user API...")

    operations = extract_app_user_operations()

    print(f"Found {len(operations)} operations")

    # حفظ النتائج
    with open('task7_simple_app_user_operations.csv', 'w', newline='', encoding='utf-8') as f:
        if operations:
            fieldnames = operations[0].keys()
            writer = csv.DictWriter(f, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(operations)

    print(f"Saved {len(operations)} operations to task7_simple_app_user_operations.csv")

if __name__ == '__main__':
    main()
