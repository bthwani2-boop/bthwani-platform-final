#!/usr/bin/env python3
"""
Resolve Universe op_uid conflicts - Wave 2-T2
سياسة حسم conflict_resolved وتعديل الملف
"""

import csv
import os
from collections import defaultdict
from datetime import datetime

def resolve_universe_conflicts():
    """Resolve conflicts in universe and set conflict_resolved flags"""

    print("=" * 70)
    print("  BThwani - Universe Conflicts Resolution")
    print("  Wave 2-T2: conflict_resolved policy and file updates")
    print(f"  Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 70)

    # File paths
    universe_file = "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv"
    conflicts_report = "reports/universe/universe_opuid_duplicates.csv"
    archive_file = "legacy/operations/Master_OPERATIONS_UNIVERSE_conflicts_archive.csv"
    pending_report = "reports/universe/conflicts_pending_review.csv"

    # Create directories
    os.makedirs(os.path.dirname(archive_file), exist_ok=True)
    os.makedirs(os.path.dirname(pending_report), exist_ok=True)

    # Read conflicts report to understand the issues
    print("Reading conflicts report...")
    conflicts_data = []
    with open(conflicts_report, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            conflicts_data.append(row)

    # Read universe data
    print("Reading universe data...")
    universe_data = []
    with open(universe_file, 'r', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f)
        headers = reader.fieldnames
        for row in reader:
            universe_data.append(row)

    print(f"Loaded {len(universe_data)} operations from universe")

    # Group universe data by op_uid
    universe_by_op_uid = defaultdict(list)
    for row in universe_data:
        op_uid = row.get('op_uid', '')
        if op_uid:
            universe_by_op_uid[op_uid].append(row)

    # Apply conflict resolution policy
    print("Applying conflict resolution policy...")

    # Policy: Choose backend_implementation over openapi_spec
    resolved_operations = []
    archived_conflicts = []
    pending_review = []

    total_processed = 0
    conflicts_resolved = 0

    for op_uid, entries in universe_by_op_uid.items():
        total_processed += 1

        if len(entries) == 1:
            # No conflict - single entry
            entry = entries[0]
            entry['conflict_resolved'] = 'true'
            resolved_operations.append(entry)
            conflicts_resolved += 1
        else:
            # Multiple entries - resolve conflict
            print(f"Resolving conflict for {op_uid} ({len(entries)} entries)")

            # Find backend_implementation entries
            backend_entries = [e for e in entries if e.get('category') == 'backend_implementation']
            openapi_entries = [e for e in entries if e.get('category') == 'openapi_spec']

            canonical_entry = None

            if backend_entries:
                # Choose backend implementation as canonical
                canonical_entry = backend_entries[0]
                print(f"  -> Selected backend_implementation as canonical")
            elif len(entries) == 2 and all(e.get('category') == 'openapi_spec' for e in entries):
                # Both are openapi_spec - choose first one
                canonical_entry = entries[0]
                print(f"  -> Selected first openapi_spec as canonical")
            else:
                # Complex conflict - mark for manual review
                print(f"  -> Complex conflict - marking for manual review")
                for entry in entries:
                    entry_copy = entry.copy()
                    entry_copy['conflict_status'] = 'PENDING_REVIEW'
                    pending_review.append(entry_copy)
                continue

            # Set canonical entry as resolved
            canonical_entry['conflict_resolved'] = 'true'
            resolved_operations.append(canonical_entry)
            conflicts_resolved += 1

            # Archive the other entries
            for entry in entries:
                if entry != canonical_entry:
                    archived_entry = entry.copy()
                    archived_entry['archived_reason'] = 'DUPLICATE_RESOLVED'
                    archived_entry['canonical_op_uid'] = op_uid
                    archived_entry['resolution_date'] = datetime.now().isoformat()
                    archived_conflicts.append(archived_entry)

    # Calculate statistics
    total_operations = len(universe_data)
    resolved_percentage = (conflicts_resolved / total_operations) * 100 if total_operations > 0 else 0

    print("\nResolution Statistics:")
    print(f"  Total operations: {total_operations}")
    print(f"  Resolved conflicts: {conflicts_resolved}")
    print(f"  Resolution percentage: {resolved_percentage:.2f}%")
    print(f"  Archived conflicts: {len(archived_conflicts)}")
    print(f"  Pending manual review: {len(pending_review)}")

    # Save resolved universe
    print("\nSaving resolved universe...")
    with open(universe_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=headers)
        writer.writeheader()
        writer.writerows(resolved_operations)

    # Save archived conflicts
    if archived_conflicts:
        print(f"Saving archived conflicts to: {archive_file}")
        archive_headers = headers + ['archived_reason', 'canonical_op_uid', 'resolution_date']
        with open(archive_file, 'w', newline='', encoding='utf-8') as f:
            writer = csv.DictWriter(f, fieldnames=archive_headers)
            writer.writeheader()
            writer.writerows(archived_conflicts)

    # Save pending review cases
    if pending_review:
        print(f"Saving pending review cases to: {pending_report}")
        pending_headers = headers + ['conflict_status']
        with open(pending_report, 'w', newline='', encoding='utf-8') as f:
            writer = csv.DictWriter(f, fieldnames=pending_headers)
            writer.writeheader()
            writer.writerows(pending_review)

    print("\n[SUCCESS] Conflict resolution completed!")
    print(f"   - Universe updated: {len(resolved_operations)} operations")
    print(f"   - Conflicts archived: {len(archived_conflicts)} entries")
    print(f"   - Pending review: {len(pending_review)} cases")
    print(f"   - Resolution rate: {resolved_percentage:.2f}%")
    print("=" * 70)

if __name__ == "__main__":
    resolve_universe_conflicts()
