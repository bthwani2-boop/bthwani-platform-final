#!/usr/bin/env python3
"""
Analyze TRACE vs OAS mapping - Wave 4-T1
تحليل تطابق TRACE مع OAS وإنشاء تقرير مفصل
"""

import csv
from collections import defaultdict
from datetime import datetime

def analyze_trace_oas_mapping():
    """Analyze detailed mapping between TRACE and OAS operations"""

    print("=" * 70)
    print("  BThwani - TRACE vs OAS Mapping Analysis")
    print("  Wave 4-T1: Detailed TRACE-OAS mapping report")
    print(f"  Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 70)

    # File paths
    trace_file = "contracts/trace/Master_TRACEABILITY.csv"
    oas_file = "contracts/master/Master_OAS_OPERATIONS.csv"

    print(f"Reading TRACE file: {trace_file}")
    trace_rows = []
    with open(trace_file, 'r', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f)
        for row in reader:
            trace_rows.append(row)

    print(f"Reading OAS file: {oas_file}")
    oas_rows = []
    with open(oas_file, 'r', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f)
        for row in reader:
            oas_rows.append(row)

    print(f"Loaded {len(trace_rows)} TRACE rows and {len(oas_rows)} OAS rows")

    # Build OAS key lookup (method:path)
    oas_keys = set()
    oas_lookup = {}
    for row in oas_rows:
        method = row.get('method', '').strip().upper()
        path = row.get('path', '').strip()
        if method and path:
            key = f"{method}|{path}"
            oas_keys.add(key)
            oas_lookup[key] = row

    print(f"OAS has {len(oas_keys)} unique keys")

    # Analyze TRACE operations
    trace_keys = set()
    trace_with_method_path = []
    trace_without_method_path = []

    for row in trace_rows:
        method = row.get('Method', '').strip().upper()
        path = row.get('Path', '').strip()
        if method and path:
            key = f"{method}|{path}"
            trace_keys.add(key)
            trace_with_method_path.append((key, row))
        else:
            trace_without_method_path.append(row)

    print(f"TRACE has {len(trace_keys)} unique keys")
    print(f"TRACE rows with Method+Path: {len(trace_with_method_path)}")
    print(f"TRACE rows without Method+Path: {len(trace_without_method_path)}")

    # Find matches and mismatches
    trace_in_oas = set()
    trace_not_in_oas = set()

    for key, row in trace_with_method_path:
        if key in oas_keys:
            trace_in_oas.add(key)
        else:
            trace_not_in_oas.add(key)

    print("\nMapping Analysis:")
    print(f"  TRACE operations in OAS: {len(trace_in_oas)}")
    print(f"  TRACE operations NOT in OAS: {len(trace_not_in_oas)}")
    print(f"  Coverage: {len(trace_in_oas)/len(trace_keys)*100:.1f}%")

    # Create detailed report
    print("\nGenerating detailed reports...")

    # Report 1: TRACE operations found in OAS
    trace_matched_file = "reports/trace/trace_operations_in_oas.csv"
    with open(trace_matched_file, 'w', newline='', encoding='utf-8') as f:
        fieldnames = ['method', 'path', 'operation_id', 'surface', 'screen_id', 'interaction', 'surface_id']
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()

        for key in trace_in_oas:
            method, path = key.split('|', 1)
            # Find the TRACE row for this key
            for trace_key, trace_row in trace_with_method_path:
                if trace_key == key:
                    writer.writerow({
                        'method': method,
                        'path': path,
                        'operation_id': trace_row.get('OperationId', ''),
                        'surface': trace_row.get('Surface', ''),
                        'screen_id': trace_row.get('ScreenId', ''),
                        'interaction': trace_row.get('Interaction', ''),
                        'surface_id': trace_row.get('surfaceId', '')
                    })
                    break

    # Report 2: TRACE operations NOT found in OAS
    trace_unmatched_file = "reports/trace/trace_operations_not_in_oas.csv"
    with open(trace_unmatched_file, 'w', newline='', encoding='utf-8') as f:
        fieldnames = ['method', 'path', 'operation_id', 'surface', 'screen_id', 'interaction', 'surface_id', 'reason']
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()

        for key in trace_not_in_oas:
            method, path = key.split('|', 1)
            # Find the TRACE row for this key
            for trace_key, trace_row in trace_with_method_path:
                if trace_key == key:
                    writer.writerow({
                        'method': method,
                        'path': path,
                        'operation_id': trace_row.get('OperationId', ''),
                        'surface': trace_row.get('Surface', ''),
                        'screen_id': trace_row.get('ScreenId', ''),
                        'interaction': trace_row.get('Interaction', ''),
                        'surface_id': trace_row.get('surfaceId', ''),
                        'reason': 'Not found in OAS operations'
                    })
                    break

    # Report 3: OAS operations NOT found in TRACE
    oas_not_in_trace_file = "reports/trace/oas_operations_not_in_trace.csv"
    with open(oas_not_in_trace_file, 'w', newline='', encoding='utf-8') as f:
        fieldnames = ['method', 'path', 'operation_id', 'service_code']
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()

        for key in oas_keys:
            if key not in trace_keys:
                method, path = key.split('|', 1)
                oas_row = oas_lookup[key]
                writer.writerow({
                    'method': method,
                    'path': path,
                    'operation_id': oas_row.get('operation_id', ''),
                    'service_code': oas_row.get('service_code', '')
                })

    # Summary statistics by service
    print("\nService-level Analysis:")

    # TRACE operations by surface
    surface_stats = defaultdict(int)
    for key in trace_in_oas:
        for trace_key, trace_row in trace_with_method_path:
            if trace_key == key:
                surface = trace_row.get('Surface', 'Unknown')
                surface_stats[surface] += 1
                break

    print("TRACE operations in OAS by Surface:")
    for surface, count in sorted(surface_stats.items(), key=lambda x: x[1], reverse=True):
        print(f"  {surface}: {count}")

    # OAS operations not in TRACE by service
    service_stats = defaultdict(int)
    for key in oas_keys:
        if key not in trace_keys:
            oas_row = oas_lookup[key]
            service = oas_row.get('service_code', 'UNKNOWN')
            service_stats[service] += 1

    print("\nOAS operations NOT in TRACE by Service:")
    for service, count in sorted(service_stats.items(), key=lambda x: x[1], reverse=True)[:10]:
        print(f"  {service}: {count}")

    print("\nFiles Generated:")
    print(f"  [OK] {trace_matched_file}: {len(trace_in_oas)} operations")
    print(f"  [WARN] {trace_unmatched_file}: {len(trace_not_in_oas)} operations")
    print(f"  [INFO] {oas_not_in_trace_file}: {len(oas_keys) - len(trace_in_oas)} operations")

    print("\n[SUCCESS] TRACE vs OAS mapping analysis completed!")
    print("=" * 70)

if __name__ == "__main__":
    analyze_trace_oas_mapping()
