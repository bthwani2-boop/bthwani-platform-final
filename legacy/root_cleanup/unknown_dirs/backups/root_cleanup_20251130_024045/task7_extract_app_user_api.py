#!/usr/bin/env python3
"""
مهمة 7: استخراج العمليات من app-user API constants
"""

import re
import csv

def extract_app_user_api_operations():
    """استخراج العمليات من apps/app-user/src/constants/api.ts"""
    operations = []

    try:
        with open('apps/app-user/src/constants/api.ts', 'r', encoding='utf-8') as f:
            content = f.read()

        # استخراج API_ENDPOINTS
        endpoints_match = re.search(r'API_ENDPOINTS\s*=\s*\{([^}]+)\}', content, re.DOTALL)
        if not endpoints_match:
            print("No API_ENDPOINTS found")
            return operations

        endpoints_content = endpoints_match.group(1)

        # استخراج كل خدمة ومساراتها - استخدام نمط أبسط
        # البحث عن أسماء الخدمات
        service_names = re.findall(r'(\w+):\s*\{', endpoints_content)

        print(f"Found {len(service_names)} service names: {service_names}")

        for service_name in service_names:
            print(f"Processing service: {service_name}")

            # استخراج محتوى الخدمة
            service_pattern = rf'{service_name}:\s*\{{([^}}]+)\}}'
            service_match = re.search(service_pattern, endpoints_content, re.DOTALL)

            if service_match:
                service_content = service_match.group(1)
                print(f"Service {service_name} content length: {len(service_content)}")

                # استخراج المسارات العادية
                path_matches = re.findall(r'(\w+):\s*[\'"]([^\'"]+)[\'"]', service_content)
                for endpoint_name, path in path_matches:
                    operations.append({
                        'source_file': 'apps/app-user/src/constants/api.ts',
                        'kind': 'APP_API',
                        'hub': 'BThwani Platform API',
                        'method': 'GET',  # افتراضي
                        'path': path,
                        'endpoint_name': endpoint_name,
                        'service_tag': service_name.upper(),
                        'app': 'app-user'
                    })

                # استخراج المسارات الديناميكية
                dynamic_matches = re.findall(r'(\w+):\s*\([^)]+\)\s*=>\s*[\'"]([^\'"]+)[\'"]', service_content)
                for endpoint_name, path_template in dynamic_matches:
                    operations.append({
                        'source_file': 'apps/app-user/src/constants/api.ts',
                        'kind': 'APP_API_DYNAMIC',
                        'hub': 'BThwani Platform API',
                        'method': 'GET',  # افتراضي
                        'path': path_template,
                        'endpoint_name': endpoint_name,
                        'service_tag': service_name.upper(),
                        'app': 'app-user'
                    })

        for service_name, service_content in service_blocks:
            # استخراج المسارات العادية
            path_matches = re.findall(r'(\w+):\s*[\'"]([^\'"]+)[\'"]', service_content)
            for endpoint_name, path in path_matches:
                operations.append({
                    'source_file': 'apps/app-user/src/constants/api.ts',
                    'kind': 'APP_API',
                    'hub': 'BThwani Platform API',
                    'method': 'GET',  # افتراضي
                    'path': path,
                    'endpoint_name': endpoint_name,
                    'service_tag': service_name.upper(),
                    'app': 'app-user'
                })

            # استخراج المسارات الديناميكية
            dynamic_matches = re.findall(r'(\w+):\s*\([^)]+\)\s*=>\s*[\'"]([^\'"]+)[\'"]', service_content)
            for endpoint_name, path_template in dynamic_matches:
                operations.append({
                    'source_file': 'apps/app-user/src/constants/api.ts',
                    'kind': 'APP_API_DYNAMIC',
                    'hub': 'BThwani Platform API',
                    'method': 'GET',  # افتراضي
                    'path': path_template,
                    'endpoint_name': endpoint_name,
                    'service_tag': service_name.upper(),
                    'app': 'app-user'
                })

    except Exception as e:
        print(f"Error: {e}")

    return operations

def main():
    """الدالة الرئيسية"""
    print("Task 7: Extracting operations from app-user API constants...")

    operations = extract_app_user_api_operations()

    # حفظ النتائج
    with open('task7_app_user_api_operations.csv', 'w', newline='', encoding='utf-8') as f:
        if operations:
            fieldnames = operations[0].keys()
            writer = csv.DictWriter(f, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(operations)

    print(f"Saved {len(operations)} operations to task7_app_user_api_operations.csv")

if __name__ == '__main__':
    main()
