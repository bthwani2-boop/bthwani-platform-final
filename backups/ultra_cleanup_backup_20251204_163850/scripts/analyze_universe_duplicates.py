#!/usr/bin/env python3
"""
Analyze Universe op_uid duplicates
Wave 2 - T1: جرد وتحليل op_uid المكررة
"""

import csv
import os
from collections import defaultdict
from datetime import datetime

def analyze_universe_duplicates():
    """Analyze duplicated op_uid in the universe"""

    print("=" * 60)
    print("  BThwani - Universe op_uid Duplicates Analysis")
    print("  Wave 2 - T1: op_uid duplicates inventory and analysis")
    print(f"  Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 60)

    # File paths
    universe_file = "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv"
    output_file = "reports/universe/universe_opuid_duplicates.csv"

    # Create reports directory if it doesn't exist
    reports_dir = os.path.dirname(output_file)
    os.makedirs(reports_dir, exist_ok=True)
    print(f"Created reports directory: {reports_dir}")

    # Read universe file
    if not os.path.exists(universe_file):
        print(f"ERROR: Universe file not found: {universe_file}")
        return

    print(f"Reading universe file: {universe_file}")

    # Read CSV data
    universe_data = []
    with open(universe_file, 'r', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f)
        for row in reader:
            universe_data.append(row)

    print(f"Loaded {len(universe_data)} operations from universe")

    # Group by op_uid
    grouped_by_op_uid = defaultdict(list)
    for row in universe_data:
        op_uid = row.get('op_uid', '')
        if op_uid:
            grouped_by_op_uid[op_uid].append(row)

    print("Analyzing op_uid duplicates...")

    # Find duplicates (op_uid with more than one entry)
    duplicates = {op_uid: entries for op_uid, entries in grouped_by_op_uid.items() if len(entries) > 1}

    print(f"Found {len(duplicates)} duplicated op_uid entries")

    # Prepare duplicate report
    duplicate_report = []

    for op_uid, entries in duplicates.items():
        print(f"Processing duplicate op_uid: {op_uid} ({len(entries)} entries)")

        # Analyze differences between entries
        service_codes = set(entry.get('service_code', '') for entry in entries)
        http_methods = set(entry.get('http_method', '') for entry in entries)
        paths = set(entry.get('path_or_route', '') for entry in entries)
        surface_ids = set(entry.get('surface_id', '') for entry in entries)
        source_files = set(entry.get('source_file', '') for entry in entries)
        categories = set(entry.get('category', '') for entry in entries)

        # Create summary entry
        report_entry = {
            'op_uid': op_uid,
            'entry_count': len(entries),
            'service_codes': '; '.join(sorted(service_codes)),
            'http_methods': '; '.join(sorted(http_methods)),
            'paths': '; '.join(sorted(paths)),
            'surface_ids': '; '.join(sorted(surface_ids)),
            'source_files': '; '.join(sorted(source_files)),
            'categories': '; '.join(sorted(categories)),
            'has_service_conflict': len(service_codes) > 1,
            'has_method_conflict': len(http_methods) > 1,
            'has_path_conflict': len(paths) > 1,
            'has_surface_conflict': len(surface_ids) > 1,
            'conflict_resolved': 'false'
        }

        duplicate_report.append(report_entry)

        # Add detailed entries for each duplicate
        for i, entry in enumerate(entries):
            detail_entry = {
                'op_uid': f"{op_uid} [ENTRY {i+1}]",
                'entry_count': '',
                'service_codes': entry.get('service_code', ''),
                'http_methods': entry.get('http_method', ''),
                'paths': entry.get('path_or_route', ''),
                'surface_ids': entry.get('surface_id', ''),
                'source_files': entry.get('source_file', ''),
                'categories': entry.get('category', ''),
                'has_service_conflict': '',
                'has_method_conflict': '',
                'has_path_conflict': '',
                'has_surface_conflict': '',
                'conflict_resolved': ''
            }
            duplicate_report.append(detail_entry)

        # Add separator
        separator_entry = {
            'op_uid': '---',
            'entry_count': '',
            'service_codes': '',
            'http_methods': '',
            'paths': '',
            'surface_ids': '',
            'source_files': '',
            'categories': '',
            'has_service_conflict': '',
            'has_method_conflict': '',
            'has_path_conflict': '',
            'has_surface_conflict': '',
            'conflict_resolved': ''
        }
        duplicate_report.append(separator_entry)

    # Save report
    print(f"Saving duplicate report to: {output_file}")

    fieldnames = [
        'op_uid', 'entry_count', 'service_codes', 'http_methods', 'paths',
        'surface_ids', 'source_files', 'categories', 'has_service_conflict',
        'has_method_conflict', 'has_path_conflict', 'has_surface_conflict',
        'conflict_resolved'
    ]

    with open(output_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(duplicate_report)

    # Create summary
    conflict_summary = [entry for entry in duplicate_report
                       if not (entry['op_uid'].startswith('[') or
                              entry['op_uid'] in ['---', ''])]

    service_conflicts = sum(1 for entry in conflict_summary if entry['has_service_conflict'])
    method_conflicts = sum(1 for entry in conflict_summary if entry['has_method_conflict'])
    path_conflicts = sum(1 for entry in conflict_summary if entry['has_path_conflict'])
    surface_conflicts = sum(1 for entry in conflict_summary if entry['has_surface_conflict'])

    print("")
    print("DUPLICATE ANALYSIS SUMMARY:")
    print("===========================")
    print(f"Total duplicated op_uid groups: {len(duplicates)}")
    print(f"Total duplicate entries: {sum(len(entries) for entries in duplicates.values())}")
    print("")
    print("Conflict Analysis:")
    print(f"- Service code conflicts: {service_conflicts} groups")
    print(f"- HTTP method conflicts: {method_conflicts} groups")
    print(f"- Path conflicts: {path_conflicts} groups")
    print(f"- Surface ID conflicts: {surface_conflicts} groups")

    print("")
    print(f"Report saved successfully: {output_file}")
    print(f"   Contains detailed analysis of all {len(duplicates)} duplicated op_uid groups")

    print("")
    print("=" * 60)
    print(" Wave 2-T1: op_uid duplicates analysis completed")
    print("=" * 60)

if __name__ == "__main__":
    analyze_universe_duplicates()
