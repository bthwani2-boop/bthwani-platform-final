#!/usr/bin/env python3
"""
Generate OAS vs TRACE parity reports - Wave 4-T2
إنتاج تقارير parity بين OAS و TRACE
"""

import csv
from datetime import datetime
from collections import defaultdict

def generate_oas_trace_parity():
    """Generate detailed parity analysis between OAS and TRACE"""

    print("=" * 70)
    print("  BThwani - OAS vs TRACE Parity Analysis")
    print("  Wave 4-T2: Generate detailed parity reports")
    print(f"  Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 70)

    # File paths
    oas_file = "contracts/master/Master_OAS_OPERATIONS.csv"
    trace_file = "contracts/trace/Master_TRACEABILITY.csv"

    # Output directory
    output_dir = "reports/trace"
    import os
    os.makedirs(output_dir, exist_ok=True)

    print(f"Reading OAS file: {oas_file}")
    oas_rows = []
    with open(oas_file, 'r', encoding='utf-8-sig') as f:
        lines = f.readlines()

    # Skip comment lines (starting with #)
    data_lines = [line for line in lines if not line.strip().startswith('#')]

    from io import StringIO
    reader = csv.DictReader(data_lines)
    for row in reader:
        oas_rows.append(row)

    print(f"Reading TRACE file: {trace_file}")
    trace_rows = []
    with open(trace_file, 'r', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f)
        for row in reader:
            trace_rows.append(row)

    print(f"Loaded {len(oas_rows)} OAS operations and {len(trace_rows)} TRACE rows")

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

    # Build TRACE key lookup (Method:Path)
    trace_keys = set()
    trace_lookup = {}
    trace_with_keys = []

    for row in trace_rows:
        method = row.get('Method', '').strip().upper()
        path = row.get('Path', '').strip()
        if method and path:
            key = f"{method}|{path}"
            trace_keys.add(key)
            trace_lookup[key] = row
            trace_with_keys.append(row)

    print(f"TRACE has {len(trace_keys)} unique keys from {len(trace_with_keys)} rows with Method+Path")

    # Find intersections and differences
    intersection_keys = oas_keys & trace_keys
    oas_only_keys = oas_keys - trace_keys
    trace_only_keys = trace_keys - oas_keys

    print("\nParity Analysis Results:")
    print(f"  Total OAS operations: {len(oas_keys)}")
    print(f"  Total TRACE operations: {len(trace_keys)}")
    print(f"  Common operations: {len(intersection_keys)}")
    print(f"  OAS-only operations: {len(oas_only_keys)}")
    print(f"  TRACE-only operations: {len(trace_only_keys)}")

    # Calculate coverage
    oas_coverage = (len(intersection_keys) / len(oas_keys) * 100) if oas_keys else 0
    trace_coverage = (len(intersection_keys) / len(trace_keys) * 100) if trace_keys else 0

    print(f"  OAS coverage: {oas_coverage:.2f}%")
    print(f"  TRACE coverage: {trace_coverage:.2f}%")
    # Prepare data for output files
    oas_only_data = []
    trace_only_data = []
    intersection_data = []

    # OAS-only operations
    print("\nProcessing OAS-only operations...")
    for key in oas_only_keys:
        oas_row = oas_lookup[key]
        output_row = {
            'method': key.split('|')[0],
            'path': key.split('|')[1],
            'service_code': oas_row.get('service_code', ''),
            'operation_id': oas_row.get('operation_id', ''),
            'source_origin': 'OAS_ONLY',
            'screen_id': '',
            'surface_id': '',
            'surface': '',
            'interaction': '',
            'hub_id': '',
            'tab_id': ''
        }
        oas_only_data.append(output_row)

    # TRACE-only operations
    print("Processing TRACE-only operations...")
    for key in trace_only_keys:
        trace_row = trace_lookup[key]
        output_row = {
            'method': key.split('|')[0],
            'path': key.split('|')[1],
            'service_code': '',
            'operation_id': trace_row.get('OperationId', ''),
            'source_origin': 'TRACE_ONLY',
            'screen_id': trace_row.get('ScreenId', ''),
            'surface_id': trace_row.get('surfaceId', ''),
            'surface': trace_row.get('Surface', ''),
            'interaction': trace_row.get('Interaction', ''),
            'hub_id': '',
            'tab_id': ''
        }
        trace_only_data.append(output_row)

    # Intersection operations
    print("Processing intersection operations...")
    for key in intersection_keys:
        oas_row = oas_lookup[key]
        trace_row = trace_lookup[key]

        output_row = {
            'method': key.split('|')[0],
            'path': key.split('|')[1],
            'service_code': oas_row.get('service_code', ''),
            'operation_id_oas': oas_row.get('operation_id', ''),
            'operation_id_trace': trace_row.get('OperationId', ''),
            'source_origin': 'BOTH',
            'screen_id': trace_row.get('ScreenId', ''),
            'surface_id': trace_row.get('surfaceId', ''),
            'surface': trace_row.get('Surface', ''),
            'interaction': trace_row.get('Interaction', ''),
            'hub_id': '',
            'tab_id': ''
        }
        intersection_data.append(output_row)

    # Save the three output files
    fieldnames_oas_only = [
        'method', 'path', 'service_code', 'operation_id', 'source_origin',
        'screen_id', 'surface_id', 'surface', 'interaction', 'hub_id', 'tab_id'
    ]

    fieldnames_trace_only = [
        'method', 'path', 'service_code', 'operation_id', 'source_origin',
        'screen_id', 'surface_id', 'surface', 'interaction', 'hub_id', 'tab_id'
    ]

    fieldnames_intersection = [
        'method', 'path', 'service_code', 'operation_id_oas', 'operation_id_trace',
        'source_origin', 'screen_id', 'surface_id', 'surface', 'interaction', 'hub_id', 'tab_id'
    ]

    # Save OAS-only
    oas_output_file = os.path.join(output_dir, "OAS_not_in_TRACE.csv")
    print(f"Saving OAS-only operations to: {oas_output_file}")
    with open(oas_output_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames_oas_only)
        writer.writeheader()
        writer.writerows(oas_only_data)

    # Save TRACE-only
    trace_output_file = os.path.join(output_dir, "TRACE_not_in_OAS.csv")
    print(f"Saving TRACE-only operations to: {trace_output_file}")
    with open(trace_output_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames_trace_only)
        writer.writeheader()
        writer.writerows(trace_only_data)

    # Save Intersection
    intersection_output_file = os.path.join(output_dir, "OAS_TRACE_intersection.csv")
    print(f"Saving intersection operations to: {intersection_output_file}")
    with open(intersection_output_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames_intersection)
        writer.writeheader()
        writer.writerows(intersection_data)

    # Generate summary statistics
    print("\nService-level Analysis for OAS operations not in TRACE:")
    service_stats_oas_missing = defaultdict(int)
    for row in oas_only_data:
        service = row['service_code'] or 'UNKNOWN'
        service_stats_oas_missing[service] += 1

    print("Top services with OAS operations missing from TRACE:")
    for service, count in sorted(service_stats_oas_missing.items(), key=lambda x: x[1], reverse=True)[:10]:
        print(f"  {service}: {count}")

    print("\nSurface-level Analysis for TRACE operations not in OAS:")
    surface_stats_trace_missing = defaultdict(int)
    for row in trace_only_data:
        surface = row['surface'] or 'UNKNOWN'
        surface_stats_trace_missing[surface] += 1

    print("Top surfaces with TRACE operations missing from OAS:")
    for surface, count in sorted(surface_stats_trace_missing.items(), key=lambda x: x[1], reverse=True)[:10]:
        print(f"  {surface}: {count}")

    print("\nFiles Generated:")
    print(f"  - OAS_not_in_TRACE.csv: {len(oas_only_data)} operations")
    print(f"  - TRACE_not_in_OAS.csv: {len(trace_only_data)} operations")
    print(f"  - OAS_TRACE_intersection.csv: {len(intersection_data)} operations")

    print("\nCoverage Summary:")
    print(f"  OAS coverage in TRACE: {oas_coverage:.2f}%")
    print(f"  TRACE coverage in OAS: {trace_coverage:.2f}%")
    print(f"  Total OAS operations: {len(oas_keys)}")
    print(f"  Total TRACE operations: {len(trace_keys)}")
    print(f"  Intersection: {len(intersection_keys)}")

    if oas_coverage < 70:
        print(f"  RESULT: Coverage below target (70%): {oas_coverage:.1f}% - needs improvement")
    else:
        print(f"  RESULT: Coverage meets target (≥70%): {oas_coverage:.1f}% - excellent!")

    print("\n[SUCCESS] OAS vs TRACE parity analysis completed!")
    print("=" * 70)

if __name__ == "__main__":
    generate_oas_trace_parity()
