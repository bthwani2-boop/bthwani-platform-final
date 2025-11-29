#!/usr/bin/env python3
"""
Update Master_OAS_OPERATIONS.csv with missing operations.
"""

import csv
from pathlib import Path

def clean_service_tag(source_file: str, path: str) -> str:
    """Extract proper service tag from source file and path."""
    # Extract service from source file path
    if 'services/' in source_file:
        service_part = source_file.split('services/')[1].split('/')[0]
        service = service_part.replace('srv-', '').upper()
        return service

    # Extract from path
    if path.startswith('/api/'):
        path_parts = path.split('/')
        if len(path_parts) > 2:
            service = path_parts[2].upper()
            return service

    return 'UNKNOWN'

def clean_operation_id(path: str, method: str, service_tag: str) -> str:
    """Create proper operation ID."""
    # Clean path for operation ID
    clean_path = path.replace('/api/', '').replace('/', '_').replace('{', '').replace('}', '').replace(':', '').strip('_')

    if not clean_path:
        clean_path = 'root'

    return f"{service_tag.lower()}_{clean_path}_{method.lower()}"

def update_master_oas_operations():
    """Add missing operations to Master_OAS_OPERATIONS.csv."""

    # Load existing operations
    existing_operations = set()
    existing_rows = []

    try:
        with open('registry/master-ops/Master_OAS_OPERATIONS.csv', 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                op_id = row.get('OperationId', '')
                if op_id:
                    existing_operations.add(op_id)
                existing_rows.append(row)
    except Exception as e:
        print(f"Error loading existing operations: {e}")
        return

    # Load missing operations
    missing_operations = []
    try:
        with open('missing_oas_operations.csv', 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                missing_operations.append(row)
    except Exception as e:
        print(f"Error loading missing operations: {e}")
        return

    # Process and add missing operations
    added_count = 0
    for op in missing_operations:
        # Clean up the operation
        source_file = op.get('SourceFile', '')
        path = op.get('Path', '')
        method = op.get('Method', '')

        # Fix service tag
        service_tag = clean_service_tag(source_file, path)
        op['ServiceTag'] = service_tag

        # Fix operation ID
        operation_id = clean_operation_id(path, method, service_tag)
        op['OperationId'] = operation_id

        # Skip if already exists
        if operation_id in existing_operations:
            continue

        # Add to existing operations
        existing_rows.append(op)
        existing_operations.add(operation_id)
        added_count += 1

        print(f"Added: {operation_id} - {method} {path}")

    # Save updated file - use the original fieldnames
    with open('registry/master-ops/Master_OAS_OPERATIONS.csv', 'r', encoding='utf-8') as f:
        reader = csv.reader(f)
        original_header = next(reader)
        original_fieldnames = [field.strip('"') for field in original_header]

    # Ensure all rows have the correct fields
    cleaned_rows = []
    for row in existing_rows:
        cleaned_row = {}
        for field in original_fieldnames:
            cleaned_row[field] = row.get(field, '')
        cleaned_rows.append(cleaned_row)

    with open('registry/master-ops/Master_OAS_OPERATIONS.csv', 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=original_fieldnames)
        writer.writeheader()
        writer.writerows(cleaned_rows)

    print(f"\nAdded {added_count} new operations to Master_OAS_OPERATIONS.csv")
    print(f"Total operations now: {len(existing_rows)}")

if __name__ == '__main__':
    update_master_oas_operations()
