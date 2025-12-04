#!/usr/bin/env python3
"""
Phase 6 - Add trace_key Column to Universe
Adds trace_key column (Method + Path) to Master_OPERATIONS_UNIVERSE_normalized.csv
"""

import csv
import os
from datetime import datetime

def add_trace_key_to_universe():
    """Add trace_key column to Universe file"""

    input_file = "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv"
    output_file = "registry/master/Master_OPERATIONS_UNIVERSE_normalized_with_trace_key.csv"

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

    # Check if trace_key already exists
    if 'trace_key' in fieldnames:
        print("WARNING: trace_key column already exists")
        return False

    # Add trace_key column (same format as oas_key: method + space + path)
    new_fieldnames = fieldnames + ['trace_key']

    print("Adding trace_key column...")
    updated_rows = []
    for row in rows:
        # Create trace_key: method + space + path (same as oas_key)
        method = row.get('http_method', '').strip()
        path = row.get('path_or_route', '').strip()
        trace_key = f"{method} {path}" if method and path else ""

        # Add to row
        row['trace_key'] = trace_key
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

    print("Validation - First 5 rows with trace_key:")
    for i, row in enumerate(sample_rows, 1):
        print(f"  Row {i}: {row.get('trace_key', 'MISSING')}")

    # Replace original file
    print(f"Replacing original file...")
    os.replace(output_file, input_file)

    print("SUCCESS: trace_key column added to Universe file")
    return True

if __name__ == "__main__":
    success = add_trace_key_to_universe()
    exit(0 if success else 1)
