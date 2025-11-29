#!/usr/bin/env python3
"""
Check rows with empty oas_key in Universe
"""

import csv

def check_empty_oas_keys():
    with open('registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv', 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        empty_rows = []
        for i, row in enumerate(reader):
            if not row.get('oas_key', '').strip():
                empty_rows.append({
                    'row': i+2,
                    'op_uid': row.get('op_uid', ''),
                    'http_method': row.get('http_method', ''),
                    'path_or_route': row.get('path_or_route', '')
                })

    print(f'Found {len(empty_rows)} rows with empty oas_key')
    print('\nFirst 10 rows with empty oas_key:')
    for row in empty_rows[:10]:
        print(f'Row {row["row"]}: {row["op_uid"]} - method: "{row["http_method"]}", path: "{row["path_or_route"]}"')

    # Check if they have method or path
    no_method = sum(1 for r in empty_rows if not r['http_method'])
    no_path = sum(1 for r in empty_rows if not r['path_or_route'])

    print(f'\nAnalysis:')
    print(f'Rows with no http_method: {no_method}')
    print(f'Rows with no path_or_route: {no_path}')

if __name__ == "__main__":
    check_empty_oas_keys()
