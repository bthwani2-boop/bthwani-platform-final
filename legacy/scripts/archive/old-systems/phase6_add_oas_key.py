#!/usr/bin/env python3
"""
Phase 6 - Add oas_key Column to Universe
Adds oas_key column (method + path) to Master_OPERATIONS_UNIVERSE_normalized.csv
"""

import csv
import os
from datetime import datetime

def add_oas_key_to_universe():
    """Add oas_key column to Universe file"""

    input_file = "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv"
    output_file = "registry/master/Master_OPERATIONS_UNIVERSE_normalized_with_keys.csv"
    backup_file = f"registry/master/Master_OPERATIONS_UNIVERSE_normalized_backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"

    if not os.path.exists(input_file):
        print(f"ERROR: Input file not found: {input_file}")
        return False

    print(f"Reading Universe file: {input_file}")

    # Read the data
    with open(input_file, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        fieldnames = reader.fieldnames
        rows = list(reader)

    print(f"Loaded {len(rows)} rows")

    # Check if oas_key already exists
    if 'oas_key' in fieldnames:
        print("WARNING: oas_key column already exists")
        return False

    # Create backup
    print(f"Creating backup: {backup_file}")
    with open(input_file, 'r', encoding='utf-8') as f:
        with open(backup_file, 'w', encoding='utf-8') as b:
            b.write(f.read())

    # Add oas_key column
    new_fieldnames = fieldnames + ['oas_key']

    print("Adding oas_key column...")
    updated_rows = []
    for row in rows:
        # Create oas_key: method + space + path
        method = row.get('http_method', '').strip()
        path = row.get('path_or_route', '').strip()
        oas_key = f"{method} {path}" if method and path else ""

        # Add to row
        row['oas_key'] = oas_key
        updated_rows.append(row)

    # Write updated file
    print(f"Writing updated file: {output_file}")
    with open(output_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=new_fieldnames)
        writer.writeheader()
        writer.writerows(updated_rows)

    # Validate the result
    with open(output_file, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        sample_rows = list(reader)[:5]

    print("Validation - First 5 rows with oas_key:")
    for i, row in enumerate(sample_rows, 1):
        print(f"  Row {i}: {row.get('oas_key', 'MISSING')}")

    # Replace original file
    print(f"Replacing original file...")
    os.replace(output_file, input_file)

    print("SUCCESS: oas_key column added to Universe file")
    return True

if __name__ == "__main__":
    success = add_oas_key_to_universe()
    exit(0 if success else 1)
