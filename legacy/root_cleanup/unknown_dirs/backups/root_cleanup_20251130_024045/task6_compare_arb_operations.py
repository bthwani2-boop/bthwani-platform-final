#!/usr/bin/env python3
"""
مهمة 6: مقارنة عمليات ARB مع الملفات الموجودة وإضافة المفقود
"""

import csv

def load_existing_operations():
    """تحميل العمليات الموجودة في Master_OAS_OPERATIONS.csv"""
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

def load_arb_operations():
    """تحميل العمليات المستخرجة من ARB"""
    operations = []

    try:
        with open('task5_arb_operations.csv', 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                operations.append(row)
    except Exception as e:
        print(f"Error loading ARB operations: {e}")

    return operations

def find_missing_operations(arb_ops, existing_ops):
    """العثور على العمليات المفقودة"""
    missing = []

    for op in arb_ops:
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

    except Exception as e:
        print(f"Error adding operations: {e}")

def main():
    """الدالة الرئيسية"""
    print("Task 6: Comparing ARB operations with existing ones...")

    # تحميل العمليات الموجودة
    existing = load_existing_operations()
    print(f"Found {len(existing)} existing operations")

    # تحميل عمليات ARB
    arb_ops = load_arb_operations()
    print(f"Found {len(arb_ops)} ARB operations")

    # العثور على المفقود
    missing = find_missing_operations(arb_ops, existing)
    print(f"Found {len(missing)} missing operations")

    if missing:
        print("Adding missing operations...")
        add_missing_operations(missing)

        # حفظ قائمة المضافة
        with open('task6_added_arb_operations.csv', 'w', newline='', encoding='utf-8') as f:
            if missing:
                fieldnames = missing[0].keys()
                writer = csv.DictWriter(f, fieldnames=fieldnames)
                writer.writeheader()
                writer.writerows(missing)

        print(f"Added {len(missing)} new ARB operations")
    else:
        print("No new operations to add!")

if __name__ == '__main__':
    main()
