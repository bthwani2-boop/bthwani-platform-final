#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
دمج العمليات المستخرجة من ملفات YAML المعطوبة في master
"""

import json
import yaml
from pathlib import Path

def load_json_file(file_path):
    """تحميل ملف JSON"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        return data
    except Exception as e:
        print(f"Error loading {file_path}: {e}")
        return None

def load_yaml_file(file_path):
    """تحميل ملف YAML"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            data = yaml.safe_load(f)
        return data
    except Exception as e:
        print(f"Error loading {file_path}: {e}")
        return None

def main():
    # تحميل العمليات المستخرجة من الملفات المعطوبة
    broken_operations = load_json_file('broken_yaml_operations.json')
    if not broken_operations:
        print("No operations found in broken_yaml_operations.json")
        return

    print(f"Loaded {len(broken_operations)} operations from broken YAML files")

    # تحميل Master OpenAPI
    master_path = 'master/Master_dashboard OpenAPI.yaml'
    master_data = load_yaml_file(master_path)

    if not master_data:
        print("Failed to load Master OpenAPI")
        return

    # إنشاء خريطة للعمليات الموجودة
    existing_operations = set()
    if 'paths' in master_data:
        for path, methods in master_data['paths'].items():
            for method, operation in methods.items():
                if isinstance(operation, dict) and 'operationId' in operation:
                    existing_operations.add(operation['operationId'])

    print(f"Existing operations in master: {len(existing_operations)}")

    # إضافة العمليات الجديدة
    added_count = 0
    if 'paths' not in master_data:
        master_data['paths'] = {}

    for operation in broken_operations:
        op_id = operation['operation_id']
        if op_id not in existing_operations:
            path = operation['path']
            method = operation['method'].lower()

            if path not in master_data['paths']:
                master_data['paths'][path] = {}

            if method not in master_data['paths'][path]:
                master_data['paths'][path][method] = {
                    'operationId': op_id,
                    'summary': operation.get('description', ''),
                    'description': operation.get('description', ''),
                    'tags': operation.get('tags', []),
                    'responses': {
                        '200': {
                            'description': 'Success'
                        }
                    }
                }
                added_count += 1
                print(f"Added operation: {op_id}")

    # حفظ الملف المحدث
    try:
        with open(master_path, 'w', encoding='utf-8') as f:
            yaml.dump(master_data, f, allow_unicode=True, sort_keys=False, default_flow_style=False)
        print(f"\nSuccessfully added {added_count} new operations to Master OpenAPI")
        print(f"Total operations in master: {len(existing_operations) + added_count}")
    except Exception as e:
        print(f"Error saving Master OpenAPI: {e}")

if __name__ == "__main__":
    main()
