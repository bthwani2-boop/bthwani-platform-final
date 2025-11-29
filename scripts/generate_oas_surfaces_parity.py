#!/usr/bin/env python3
"""
Generate OAS vs Surfaces parity analysis - Wave 3-T1
إنتاج ملفات parity مفصلة بين OAS و Surfaces
"""

import csv
import os
from collections import defaultdict
from datetime import datetime

def generate_oas_surfaces_parity():
    """Generate detailed parity analysis between OAS and Surfaces"""

    print("=" * 70)
    print("  BThwani - OAS vs Surfaces Parity Analysis")
    print("  Wave 3-T1: Generate detailed parity files")
    print(f"  Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 70)

    # File paths
    oas_file = "contracts/master/Master_OAS_OPERATIONS.csv"
    surfaces_file = "registry/master/Master_OPERATIONS_UNIVERSE_surfaces_normalized.csv"

    # Output directory
    output_dir = "reports/parity"
    os.makedirs(output_dir, exist_ok=True)

    print(f"Reading OAS file: {oas_file}")
    oas_data = []
    with open(oas_file, 'r', encoding='utf-8-sig') as f:
        lines = f.readlines()

    # Skip comment lines (starting with #)
    data_lines = [line for line in lines if not line.strip().startswith('#')]

    from io import StringIO
    reader = csv.DictReader(data_lines)
    for row in reader:
        oas_data.append(row)

    print(f"Reading Surfaces file: {surfaces_file}")
    surfaces_data = []
    with open(surfaces_file, 'r', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f)
        for row in reader:
            surfaces_data.append(row)

    print(f"Loaded {len(oas_data)} OAS operations and {len(surfaces_data)} Surface operations")

    # Create lookup dictionaries using method+path as key
    oas_lookup = {}
    for row in oas_data:
        method = row.get('method', '').strip()
        path = row.get('path', '').strip()
        if method and path:
            key = f"{method}:{path}"
            oas_lookup[key] = row

    surfaces_lookup = {}
    for row in surfaces_data:
        method = row.get('http_method', '').strip()
        path = row.get('path_or_route', '').strip()
        if method and path:
            key = f"{method}:{path}"
            surfaces_lookup[key] = row

    print("Analyzing parity between OAS and Surfaces...")

    # Find intersections and differences
    oas_keys = set(oas_lookup.keys())
    surfaces_keys = set(surfaces_lookup.keys())

    intersection_keys = oas_keys & surfaces_keys
    oas_only_keys = oas_keys - surfaces_keys
    surfaces_only_keys = surfaces_keys - oas_keys

    print("\nParity Analysis Results:")
    print(f"  Total OAS operations: {len(oas_keys)}")
    print(f"  Total Surfaces operations: {len(surfaces_keys)}")
    print(f"  Common operations: {len(intersection_keys)}")
    print(f"  OAS-only operations: {len(oas_only_keys)}")
    print(f"  Surfaces-only operations: {len(surfaces_only_keys)}")
    print(f"  OAS coverage: {len(intersection_keys)/len(oas_keys)*100:.2f}%")
    print(f"  Surfaces coverage: {len(intersection_keys)/len(surfaces_keys)*100:.2f}%")

    # Prepare data for output files
    oas_only_data = []
    surfaces_only_data = []
    intersection_data = []

    # OAS-only operations
    print("\nProcessing OAS-only operations...")
    for key in oas_only_keys:
        oas_row = oas_lookup[key]
        output_row = {
            'method': oas_row.get('method', ''),
            'path': oas_row.get('path', ''),
            'service_code_oas': oas_row.get('service_code', ''),
            'operation_id': oas_row.get('operation_id', ''),
            'source_origin': 'OAS',
            'surface_id': '',
            'dashboard_tab_id': '',
            'action_id': '',
            'hub_id': '',
            'tab_id': '',
            'source_file': '',
            'category': '',
            'parity_status': 'OAS_ONLY'
        }
        oas_only_data.append(output_row)

    # Surfaces-only operations
    print("Processing Surfaces-only operations...")
    for key in surfaces_only_keys:
        surf_row = surfaces_lookup[key]
        output_row = {
            'method': surf_row.get('http_method', ''),
            'path_or_route': surf_row.get('path_or_route', ''),
            'service_code_surfaces': surf_row.get('service_code', ''),
            'operation_id': surf_row.get('op_uid', ''),
            'source_origin': 'SURFACES',
            'surface_id': surf_row.get('surface_id', ''),
            'dashboard_tab_id': surf_row.get('dashboard_tab_id', ''),
            'action_id': surf_row.get('action_id', ''),
            'hub_id': '',  # Will be derived if possible
            'tab_id': '',  # Will be derived if possible
            'source_file': surf_row.get('source_file', ''),
            'category': surf_row.get('category', ''),
            'parity_status': 'SURFACES_ONLY'
        }
        surfaces_only_data.append(output_row)

    # Intersection operations
    print("Processing intersection operations...")
    for key in intersection_keys:
        oas_row = oas_lookup[key]
        surf_row = surfaces_lookup[key]

        output_row = {
            'method': oas_row.get('method', ''),
            'path': oas_row.get('path', ''),
            'path_or_route': surf_row.get('path_or_route', ''),
            'service_code_oas': oas_row.get('service_code', ''),
            'service_code_surfaces': surf_row.get('service_code', ''),
            'operation_id_oas': oas_row.get('operation_id', ''),
            'operation_id_surfaces': surf_row.get('op_uid', ''),
            'source_origin': 'BOTH',
            'surface_id': surf_row.get('surface_id', ''),
            'dashboard_tab_id': surf_row.get('dashboard_tab_id', ''),
            'action_id': surf_row.get('action_id', ''),
            'hub_id': '',  # Will be derived if possible
            'tab_id': '',  # Will be derived if possible
            'source_file_oas': '',
            'source_file_surfaces': surf_row.get('source_file', ''),
            'category': surf_row.get('category', ''),
            'service_domain': surf_row.get('service_domain', ''),
            'parity_status': 'INTERSECTION'
        }
        intersection_data.append(output_row)

    # Save the three output files
    fieldnames_oas_only = [
        'method', 'path', 'service_code_oas', 'operation_id', 'source_origin',
        'surface_id', 'dashboard_tab_id', 'action_id', 'hub_id', 'tab_id',
        'source_file', 'category', 'parity_status'
    ]

    fieldnames_surfaces_only = [
        'method', 'path_or_route', 'service_code_surfaces', 'operation_id', 'source_origin',
        'surface_id', 'dashboard_tab_id', 'action_id', 'hub_id', 'tab_id',
        'source_file', 'category', 'parity_status'
    ]

    fieldnames_intersection = [
        'method', 'path', 'path_or_route', 'service_code_oas', 'service_code_surfaces',
        'operation_id_oas', 'operation_id_surfaces', 'source_origin', 'surface_id',
        'dashboard_tab_id', 'action_id', 'hub_id', 'tab_id', 'source_file_oas',
        'source_file_surfaces', 'category', 'service_domain', 'parity_status'
    ]

    # Save OAS-only
    oas_output_file = os.path.join(output_dir, "OAS_not_in_Surfaces.csv")
    print(f"Saving OAS-only operations to: {oas_output_file}")
    with open(oas_output_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames_oas_only)
        writer.writeheader()
        writer.writerows(oas_only_data)

    # Save Surfaces-only
    surfaces_output_file = os.path.join(output_dir, "Surfaces_not_in_OAS.csv")
    print(f"Saving Surfaces-only operations to: {surfaces_output_file}")
    with open(surfaces_output_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames_surfaces_only)
        writer.writeheader()
        writer.writerows(surfaces_only_data)

    # Save Intersection
    intersection_output_file = os.path.join(output_dir, "OAS_Surfaces_intersection.csv")
    print(f"Saving intersection operations to: {intersection_output_file}")
    with open(intersection_output_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames_intersection)
        writer.writeheader()
        writer.writerows(intersection_data)

    # Calculate coverage percentages
    total_oas = len(oas_keys)
    total_surfaces = len(surfaces_keys)
    intersection_count = len(intersection_keys)

    oas_coverage = (intersection_count / total_oas * 100) if total_oas > 0 else 0
    surfaces_coverage = (intersection_count / total_surfaces * 100) if total_surfaces > 0 else 0

    print("\nCoverage Statistics:")
    print(f"  OAS operations: {total_oas}")
    print(f"  Surfaces operations: {total_surfaces}")
    print(f"  Intersection: {intersection_count}")
    print(f"  OAS coverage: {oas_coverage:.2f}%")
    print(f"  Surfaces coverage: {surfaces_coverage:.2f}%")

    print("\nFiles Generated:")
    print(f"  - OAS_not_in_Surfaces.csv: {len(oas_only_keys)} operations")
    print(f"  - Surfaces_not_in_OAS.csv: {len(surfaces_only_keys)} operations")
    print(f"  - OAS_Surfaces_intersection.csv: {len(intersection_keys)} operations")

    print("\n[SUCCESS] OAS vs Surfaces parity analysis completed!")
    print("=" * 70)

if __name__ == "__main__":
    generate_oas_surfaces_parity()
