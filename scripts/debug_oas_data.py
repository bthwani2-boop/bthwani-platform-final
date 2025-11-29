#!/usr/bin/env python3
"""Debug OAS data reading"""

import csv

def load_csv_file(filepath):
    """Load CSV file with proper encoding handling and comment skipping"""
    encodings = ['utf-8', 'utf-8-sig', 'latin-1']
    for encoding in encodings:
        try:
            with open(filepath, 'r', encoding=encoding) as f:
                lines = f.readlines()

            # Skip comment lines (starting with #)
            data_lines = []
            for line in lines:
                line = line.strip()
                if line and not line.startswith('#'):
                    data_lines.append(line)

            # Parse as CSV
            from io import StringIO
            csv_content = '\n'.join(data_lines)
            return list(csv.DictReader(StringIO(csv_content)))
        except (UnicodeDecodeError, Exception) as e:
            print(f"Error with {encoding}: {e}")
            continue
    raise UnicodeDecodeError(f"Could not decode {filepath}")

# Test loading OAS data
print("Testing OAS data loading...")
oas_data = load_csv_file("contracts/master/Master_OAS_OPERATIONS.csv")
print(f"Loaded {len(oas_data)} OAS operations")

for i, row in enumerate(oas_data[:5]):
    print(f"Row {i+1}: {row}")

# Test loading surface exposure data
print("\nTesting surface exposure data loading...")
surface_data = load_csv_file("reports/parity/OAS_without_surfaces_vv01_11.csv")
print(f"Loaded {len(surface_data)} surface exposure records")

surface_dict = {}
for row in surface_data:
    operation_id = row.get('operation_id', '').strip()
    if operation_id:
        surface_dict[operation_id] = row.get('surface_exposure', 'unknown')

print(f"Created surface exposure dictionary with {len(surface_dict)} entries")

# Test matching
print("\nTesting matching...")
matches = 0
for row in oas_data:
    operation_id = row.get('operation_id', '').strip()
    if operation_id in surface_dict:
        matches += 1

print(f"Found {matches} matches out of {len(oas_data)} OAS operations")
