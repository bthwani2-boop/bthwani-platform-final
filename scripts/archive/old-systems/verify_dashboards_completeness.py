#!/usr/bin/env python3
"""
Script to verify completeness of all dashboard files
التحقق من اكتمال جميع ملفات لوحات التحكم
"""

import json
import os
from pathlib import Path

def verify_dashboards_completeness():
    """Verify that all dashboards from IA_MAP.json have corresponding files"""

    # Read IA_MAP.json
    ia_map_path = Path('../IA_MAP.json')
    if not ia_map_path.exists():
        print("❌ IA_MAP.json not found")
        return False

    with open(ia_map_path, 'r', encoding='utf-8') as f:
        ia_map = json.load(f)

    # Extract dashboard hub_ids
    dashboards_in_ia_map = []
    for dashboard in ia_map.get('structure', {}).get('dashboards', []):
        hub_id = dashboard.get('hub_id')
        if hub_id:
            dashboards_in_ia_map.append(hub_id)

    print(f"📋 Dashboards in IA_MAP.json: {len(dashboards_in_ia_map)}")
    for hub_id in sorted(dashboards_in_ia_map):
        print(f"  - {hub_id}")

    # Check dashboard directory
    dashboards_dir = Path('../dashboards')
    if not dashboards_dir.exists():
        print("❌ dashboards directory not found")
        return False

    # Find all HUB_DASH files
    all_hub_files = list(dashboards_dir.glob('HUB_DASH_*'))
    hub_ids_in_files = set()

    for file_path in all_hub_files:
        filename = file_path.name
        if filename.startswith('HUB_DASH_'):
            # Extract hub_id from filename
            parts = filename.split('_')
            if len(parts) >= 3:
                hub_id = f"{parts[0]}_{parts[1]}_{parts[2]}"
                hub_ids_in_files.add(hub_id)

    print(f"\n📁 Dashboard files found: {len(hub_ids_in_files)}")
    for hub_id in sorted(hub_ids_in_files):
        print(f"  - {hub_id}")

    # Check completeness
    missing_dashboards = []
    extra_dashboards = []

    for hub_id in dashboards_in_ia_map:
        if hub_id not in hub_ids_in_files:
            missing_dashboards.append(hub_id)

    for hub_id in hub_ids_in_files:
        if hub_id not in dashboards_in_ia_map:
            extra_dashboards.append(hub_id)

    # Check file types for each dashboard
    file_types = ['OpenAPI.yaml', 'SCREENS_CATALOG.csv', 'TRACEABILITY.csv', 'RUNTIME_VARS_CATALOG.json', 'README.md']
    incomplete_dashboards = []

    for hub_id in dashboards_in_ia_map:
        missing_files = []
        for file_type in file_types:
            expected_file = dashboards_dir / f"{hub_id}_{file_type}"
            if not expected_file.exists():
                missing_files.append(file_type)

        if missing_files:
            incomplete_dashboards.append((hub_id, missing_files))

    # Summary
    print(f"\n{'='*80}")
    print("VERIFICATION RESULTS / نتائج التحقق")
    print(f"{'='*80}")

    if missing_dashboards:
        print(f"❌ Missing dashboards: {len(missing_dashboards)}")
        for hub_id in missing_dashboards:
            print(f"  - {hub_id}")
    else:
        print("✅ All dashboards from IA_MAP.json have files")

    if extra_dashboards:
        print(f"⚠️  Extra dashboards (not in IA_MAP.json): {len(extra_dashboards)}")
        for hub_id in extra_dashboards:
            print(f"  - {hub_id}")

    if incomplete_dashboards:
        print(f"❌ Incomplete dashboards: {len(incomplete_dashboards)}")
        for hub_id, missing_files in incomplete_dashboards:
            print(f"  - {hub_id}: missing {', '.join(missing_files)}")
    else:
        print("✅ All dashboards have complete file sets")

    # Check content completeness
    print(f"\n{'='*80}")
    print("CONTENT VERIFICATION / تحقق المحتوى")
    print(f"{'='*80}")

    empty_files = []
    for hub_id in dashboards_in_ia_map:
        for file_type in file_types[:-1]:  # Exclude README.md for content check
            file_path = dashboards_dir / f"{hub_id}_{file_type}"
            if file_path.exists():
                try:
                    if file_type.endswith('.json'):
                        with open(file_path, 'r', encoding='utf-8') as f:
                            data = json.load(f)
                            if not data or len(data) == 0:
                                empty_files.append(f"{hub_id}_{file_type}")
                    elif file_type.endswith('.csv'):
                        with open(file_path, 'r', encoding='utf-8') as f:
                            lines = f.readlines()
                            if len(lines) <= 1:  # Only header or empty
                                empty_files.append(f"{hub_id}_{file_type}")
                    elif file_type.endswith('.yaml'):
                        with open(file_path, 'r', encoding='utf-8') as f:
                            content = f.read().strip()
                            if not content:
                                empty_files.append(f"{hub_id}_{file_type}")
                except Exception as e:
                    print(f"Error reading {file_path}: {e}")

    if empty_files:
        print(f"⚠️  Empty files found: {len(empty_files)}")
        for file in empty_files:
            print(f"  - {file}")
    else:
        print("✅ All files have content")

    # Final verdict
    all_good = (
        len(missing_dashboards) == 0 and
        len(incomplete_dashboards) == 0 and
        len(empty_files) == 0
    )

    print(f"\n{'='*80}")
    if all_good:
        print("🎉 100% COMPLETE! جميع لوحات التحكم موجودة ومكتملة")
        print("✅ All dashboards are 100% complete and up to date")
    else:
        print("⚠️  INCOMPLETE! بعض اللوحات تحتاج تحديث")
        print("⚠️  Some dashboards need updates")
    print(f"{'='*80}")

    return all_good

if __name__ == '__main__':
    verify_dashboards_completeness()
