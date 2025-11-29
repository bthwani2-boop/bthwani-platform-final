#!/usr/bin/env python3
"""
Add operations to OAS - Wave 4-T4 Final
إضافة العمليات فعلياً إلى Master_OAS_OPERATIONS.csv
"""

import csv
from datetime import datetime

def add_operations_to_oas():
    """Add prepared operations to Master_OAS_OPERATIONS.csv"""

    print("=" * 70)
    print("  BThwani - Add Operations to OAS")
    print("  Wave 4-T4: Final implementation of 70% coverage")
    print(f"  Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 70)

    # Files
    prepared_file = "reports/trace/prepared_oas_additions.csv"
    oas_file = "contracts/master/Master_OAS_OPERATIONS.csv"

    print(f"Reading prepared operations: {prepared_file}")
    prepared_operations = []
    with open(prepared_file, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            prepared_operations.append(row)

    print(f"Found {len(prepared_operations)} operations to add")

    # Read existing OAS operations
    print(f"Reading existing OAS file: {oas_file}")
    existing_operations = []
    with open(oas_file, 'r', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f)
        existing_operations = list(reader)

    print(f"Found {len(existing_operations)} existing operations")

    # Check for duplicates
    print("Checking for duplicates...")
    existing_keys = set()
    for op in existing_operations:
        method = op.get('method', '').strip().upper()
        path = op.get('path', '').strip()
        if method and path:
            existing_keys.add(f"{method}|{path}")

    duplicates = []
    operations_to_add = []

    for op in prepared_operations:
        key = f"{op['method']}|{op['path']}"
        if key in existing_keys:
            duplicates.append(op)
        else:
            operations_to_add.append(op)

    print(f"Operations to add: {len(operations_to_add)}")
    print(f"Duplicates found: {len(duplicates)}")

    if duplicates:
        print("Duplicates (will be skipped):")
        for dup in duplicates[:5]:  # Show first 5
            print(f"  {dup['method']} {dup['path']} - {dup['operation_id']}")
        if len(duplicates) > 5:
            print(f"  ... and {len(duplicates) - 5} more")

    # Create new OAS operations to add
    new_oas_operations = []
    for op in operations_to_add:
        new_operation = {
            'operation_id': op['operation_id'],
            'method': op['method'],
            'path': op['path'],
            'service_code': op['service_code']
        }
        new_oas_operations.append(new_operation)

    # Backup original file
    backup_file = f"{oas_file}.backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
    print(f"Creating backup: {backup_file}")
    with open(backup_file, 'w', newline='', encoding='utf-8-sig') as f:
        writer = csv.DictWriter(f, fieldnames=['operation_id', 'method', 'path', 'service_code'])
        writer.writeheader()
        writer.writerows(existing_operations)

    # Add new operations to existing ones
    updated_operations = existing_operations + new_oas_operations

    print(f"Total operations after addition: {len(updated_operations)}")
    print(f"Added operations: {len(new_oas_operations)}")

    # Save updated OAS file
    print(f"Saving updated OAS file: {oas_file}")
    with open(oas_file, 'w', newline='', encoding='utf-8-sig') as f:
        writer = csv.DictWriter(f, fieldnames=['operation_id', 'method', 'path', 'service_code'])
        writer.writeheader()
        writer.writerows(updated_operations)

    # Create addition report
    addition_report_file = "reports/trace/oas_addition_report.csv"
    print(f"Saving addition report: {addition_report_file}")
    with open(addition_report_file, 'w', newline='', encoding='utf-8') as f:
        fieldnames = ['operation_id', 'method', 'path', 'service_code', 'original_operation_id',
                     'surface', 'phase', 'status']
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()

        # Successfully added
        for op in operations_to_add:
            writer.writerow({
                'operation_id': op['operation_id'],
                'method': op['method'],
                'path': op['path'],
                'service_code': op['service_code'],
                'original_operation_id': op['original_operation_id'],
                'surface': op['surface'],
                'phase': op['phase'],
                'status': 'ADDED'
            })

        # Duplicates
        for op in duplicates:
            writer.writerow({
                'operation_id': op['operation_id'],
                'method': op['method'],
                'path': op['path'],
                'service_code': op['service_code'],
                'original_operation_id': op['original_operation_id'],
                'surface': op['surface'],
                'phase': op['phase'],
                'status': 'DUPLICATE_SKIPPED'
            })

    # Service summary
    print("\nService Summary of Additions:")
    service_counts = {}
    for op in operations_to_add:
        service = op['service_code']
        service_counts[service] = service_counts.get(service, 0) + 1

    for service, count in sorted(service_counts.items(), key=lambda x: x[1], reverse=True):
        print(f"  {service}: {count} operations")

    print("\nVerification:")
    print(f"  Original operations: {len(existing_operations)}")
    print(f"  Operations added: {len(new_oas_operations)}")
    print(f"  Duplicates skipped: {len(duplicates)}")
    print(f"  Final total: {len(updated_operations)}")

    # Quick verification
    final_count = len(updated_operations)
    expected_count = len(existing_operations) + len(new_oas_operations)
    if final_count == expected_count:
        print("  [OK] Operation counts match")
    else:
        print(f"  [ERROR] Count mismatch: expected {expected_count}, got {final_count}")

    print("\n[SUCCESS] Operations added to OAS!")
    print("=" * 70)

    return len(new_oas_operations), len(duplicates)

def verify_addition():
    """Verify that the additions were successful"""

    print("\nVerifying additions...")

    oas_file = "contracts/master/Master_OAS_OPERATIONS.csv"
    prepared_file = "reports/trace/prepared_oas_additions.csv"

    # Read final OAS
    final_operations = []
    with open(oas_file, 'r', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f)
        final_operations = list(reader)

    # Read what should have been added
    prepared_operations = []
    with open(prepared_file, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        prepared_operations = list(reader)

    print(f"Final OAS operations: {len(final_operations)}")
    print(f"Operations that should be added: {len(prepared_operations)}")

    # Check if operations were added
    added_count = 0
    for prep_op in prepared_operations:
        found = False
        for final_op in final_operations:
            if (final_op['method'] == prep_op['method'] and
                final_op['path'] == prep_op['path'] and
                final_op['operation_id'] == prep_op['operation_id']):
                found = True
                added_count += 1
                break

        if not found:
            print(f"  [MISSING] {prep_op['method']} {prep_op['path']} - {prep_op['operation_id']}")

    print(f"Operations successfully added: {added_count}/{len(prepared_operations)}")

    if added_count == len(prepared_operations):
        print("  [SUCCESS] All operations added successfully!")
    else:
        print(f"  [WARNING] {len(prepared_operations) - added_count} operations missing!")

if __name__ == "__main__":
    added, skipped = add_operations_to_oas()
    verify_addition()
