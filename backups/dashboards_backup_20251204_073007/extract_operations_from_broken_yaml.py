#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
استخراج العمليات من ملفات YAML المعطوبة باستخدام regex
"""

import re
import json
from pathlib import Path

def extract_operations_from_broken_yaml(file_path):
    """استخراج العمليات من ملف YAML معطوب باستخدام regex"""
    operations = []

    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # البحث البسيط عن operationId و المسار
        lines = content.split('\n')
        current_path = None
        current_method = None

        for line in lines:
            line = line.strip()

            # البحث عن paths
            if line.startswith('/') and ':' in line:
                current_path = line.split(':')[0].strip()
                current_method = None

            # البحث عن methods
            elif line in ['get:', 'post:', 'put:', 'patch:', 'delete:']:
                current_method = line[:-1].upper()

            # البحث عن operationId
            elif line.startswith('operationId:'):
                op_id = line.split(':', 1)[1].strip()
                if current_path and current_method and op_id:
                    operation_data = {
                        'operation_id': op_id,
                        'method': current_method,
                        'path': current_path,
                        'description': '',
                        'tags': [],
                        'source_file': Path(file_path).name,
                        'entity_code': '',
                        'action_id': '',
                        'rbac_role': '',
                        'guards': ''
                    }
                    operations.append(operation_data)

        print(f"Extracted {len(operations)} operations from {Path(file_path).name}")

    except Exception as e:
        print(f"Error extracting operations from {file_path}: {e}")

    return operations

def main():
    # ملفات YAML المعطوبة
    broken_files = [
        'HUB_APP_CAPTAIN_OpenAPI.yaml',
        'HUB_APP_PARTNER_OpenAPI.yaml',
        'Dash-product catol/HUB_DASH_PRODUCTS_OpenAPI.yaml',
        'dash-Support and CRM/HUB_DASH_SUPPORT_AND_CRM_OpenAPI.yaml'
    ]

    all_operations = []

    for file_name in broken_files:
        file_path = Path(__file__).parent / file_name
        if file_path.exists():
            operations = extract_operations_from_broken_yaml(file_path)
            all_operations.extend(operations)

    # حفظ النتائج
    with open('broken_yaml_operations.json', 'w', encoding='utf-8') as f:
        json.dump(all_operations, f, ensure_ascii=False, indent=2)

    print(f"\nTotal extracted {len(all_operations)} operations from broken files")

if __name__ == "__main__":
    main()
