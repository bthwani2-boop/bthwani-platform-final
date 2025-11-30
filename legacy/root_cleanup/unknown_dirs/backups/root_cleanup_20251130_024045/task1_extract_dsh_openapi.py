#!/usr/bin/env python3
"""
مهمة 1: استخراج العمليات من ملف DSH OpenAPI فقط
"""

import re
import csv

def extract_dsh_operations():
    """استخراج العمليات من oas/services/dsh/openapi.yaml فقط"""
    operations = []

    try:
        with open('oas/services/dsh/openapi.yaml', 'r', encoding='utf-8') as f:
            content = f.read()

        # البحث عن قسم paths
        paths_match = re.search(r'paths:\s*\n((?:\s+.*\n)*)', content, re.MULTILINE | re.DOTALL)
        if not paths_match:
            print("No paths section found")
            return operations

        paths_content = paths_match.group(1)

        # استخراج كل مسار وعملياته
        path_blocks = re.findall(r'\s+([\'"]?(/[^\'"\s]+)[\'"]?):\s*\n((?:\s+.*\n)*?)(?=\s+[\'"]?/\w|\s*$)', paths_content, re.MULTILINE)

        print(f"Found {len(path_blocks)} path blocks")

        for i, path_block in enumerate(path_blocks):
            path = path_block[1]
            operations_content = path_block[2]

            # استخراج العمليات من كل مسار
            method_matches = re.findall(r'\s+(get|post|put|patch|delete):\s*\n', operations_content, re.IGNORECASE)

            for method in method_matches:
                # استخراج operationId إذا وجد
                operation_id_match = re.search(r'operationId:\s*([^\s\n]+)', operations_content)
                operation_id = operation_id_match.group(1) if operation_id_match else ''

                operations.append({
                    'source_file': 'oas/services/dsh/openapi.yaml',
                    'kind': 'OPENAPI',
                    'hub': 'BThwani Platform API',
                    'method': method.upper(),
                    'path': path,
                    'operation_id': operation_id if operation_id else f"dsh_{path.replace('/', '_').strip('_')}_{method.lower()}",
                    'service_tag': 'DSH'
                })

        print(f"Extracted {len(operations)} operations from DSH OpenAPI")

    except Exception as e:
        print(f"Error: {e}")

    return operations

def main():
    """الدالة الرئيسية"""
    print("Task 1: Extracting operations from DSH OpenAPI...")

    operations = extract_dsh_operations()

    # حفظ النتائج
    with open('task1_dsh_operations.csv', 'w', newline='', encoding='utf-8') as f:
        if operations:
            fieldnames = operations[0].keys()
            writer = csv.DictWriter(f, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(operations)

    print(f"Saved {len(operations)} operations to task1_dsh_operations.csv")

if __name__ == '__main__':
    main()
