#!/usr/bin/env python3
"""
Update Master_TRACEABILITY.csv with missing traceability entries.
"""

import csv
from pathlib import Path

def update_master_traceability():
    """Add missing traceability entries to Master_TRACEABILITY.csv."""

    # Load existing traceability entries
    existing_entries = []
    existing_screen_ids = set()

    try:
        with open('registry/master-ops/Master_TRACEABILITY.csv', 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                screen_id = row.get('ScreenId', '')
                if screen_id:
                    existing_screen_ids.add(screen_id)
                existing_entries.append(row)
    except Exception as e:
        print(f"Error loading existing traceability: {e}")
        return

    # Load missing traceability entries
    missing_entries = []
    try:
        with open('missing_traceability.csv', 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                missing_entries.append(row)
    except Exception as e:
        print(f"Error loading missing traceability: {e}")
        return

    # Process and add missing entries
    added_count = 0
    for entry in missing_entries:
        screen_id = entry.get('ScreenId', '')

        # Skip if already exists
        if screen_id in existing_screen_ids:
            continue

        # Add to existing entries
        existing_entries.append(entry)
        existing_screen_ids.add(screen_id)
        added_count += 1

        print(f"Added traceability: {screen_id}")

    # Save updated file - use the original fieldnames
    with open('registry/master-ops/Master_TRACEABILITY.csv', 'r', encoding='utf-8') as f:
        reader = csv.reader(f)
        original_header = next(reader)
        original_fieldnames = [field.strip('"') for field in original_header]

    # Ensure all rows have the correct fields
    cleaned_entries = []
    for entry in existing_entries:
        cleaned_entry = {}
        for field in original_fieldnames:
            cleaned_entry[field] = entry.get(field, '')
        cleaned_entries.append(cleaned_entry)

    with open('registry/master-ops/Master_TRACEABILITY.csv', 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=original_fieldnames)
        writer.writeheader()
        writer.writerows(cleaned_entries)

    print(f"\nAdded {added_count} new traceability entries to Master_TRACEABILITY.csv")
    print(f"Total traceability entries now: {len(existing_entries)}")

if __name__ == '__main__':
    update_master_traceability()
