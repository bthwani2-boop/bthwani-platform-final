#!/usr/bin/env python3
"""
مقارنة العمليات المستخرجة من الكنترولرز مع ما هو موجود في master-ops
"""

import csv

def load_existing_operations():
    """تحميل العمليات الموجودة"""
    existing = set()

    try:
        with open('registry/master-ops/Master_OAS_OPERATIONS.csv', 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                method = row.get('Method', '')
                path = row.get('Path', '')
                service = row.get('ServiceTag', '')
                key = f"{method}:{path}:{service}"
                existing.add(key)
    except Exception as e:
        print(f"Error loading existing operations: {e}")

    return existing

def load_controller_operations():
    """تحميل العمليات المستخرجة من الكنترولرز"""
    operations = []

    try:
        with open('all_controller_operations.csv', 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                operations.append(row)
    except Exception as e:
        print(f"Error loading controller operations: {e}")

    return operations

def find_missing_operations(controller_ops, existing_ops):
    """العثور على العمليات المفقودة"""
    missing = []

    for op in controller_ops:
        method = op.get('method', '')
        path = op.get('path', '')
        service = op.get('service_tag', '')

        key = f"{method}:{path}:{service}"

        if key not in existing_ops:
            missing.append({
                'SourceFile': op.get('source_file', ''),
                'Kind': op.get('kind', ''),
                'Hub': op.get('hub', ''),
                'Method': method,
                'Path': path,
                'OperationId': op.get('operation_id', ''),
                'ServiceTag': service
            })

    return missing

def add_missing_operations(missing_ops):
    """إضافة العمليات المفقودة"""
    if not missing_ops:
        print("No missing operations to add!")
        return

    try:
        with open('registry/master-ops/Master_OAS_OPERATIONS.csv', 'a', newline='', encoding='utf-8') as f:
            fieldnames = ['SourceFile', 'Kind', 'Hub', 'Method', 'Path', 'OperationId', 'ServiceTag']
            writer = csv.DictWriter(f, fieldnames=fieldnames)

            for op in missing_ops:
                writer.writerow(op)
                print(f"Added: {op['Method']} {op['Path']} ({op['ServiceTag']})")

    except Exception as e:
        print(f"Error adding operations: {e}")

def main():
    """الدالة الرئيسية"""
    print("Loading existing operations...")
    existing = load_existing_operations()
    print(f"Found {len(existing)} existing operations")

    print("Loading controller operations...")
    controller_ops = load_controller_operations()
    print(f"Found {len(controller_ops)} controller operations")

    print("Finding missing operations...")
    missing = find_missing_operations(controller_ops, existing)
    print(f"Found {len(missing)} missing operations")

    if missing:
        print("\nAdding missing operations...")
        add_missing_operations(missing)
        print(f"\nAdded {len(missing)} new operations to Master_OAS_OPERATIONS.csv")

        # حفظ قائمة العمليات المضافة
        with open('added_controller_operations.csv', 'w', newline='', encoding='utf-8') as f:
            if missing:
                fieldnames = missing[0].keys()
                writer = csv.DictWriter(f, fieldnames=fieldnames)
                writer.writeheader()
                writer.writerows(missing)

        print("Added operations saved to added_controller_operations.csv")
    else:
        print("No new operations to add!")

if __name__ == '__main__':
    main()
