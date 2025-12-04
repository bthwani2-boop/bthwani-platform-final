#!/usr/bin/env python3
"""
Task-16: تنظيف Master_SCREENS - حذف deprecated + duplicates
HIGH RISK - Backup already created
"""

import csv
from pathlib import Path
from collections import defaultdict

REPO_ROOT = Path.cwd()

print("\n🚀 Task-16: تنظيف Master_SCREENS")
print("=" * 60)

screens_file = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"

# قراءة الملف
print("\n📖 Step 1: Reading file...")
with open(screens_file, 'r', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    all_rows = list(reader)

print(f"✓ Read {len(all_rows)} screens")

# تحليل Status
status_counts = defaultdict(int)
for row in all_rows:
    status_counts[row.get('Status', 'UNKNOWN')] += 1

print("\n📊 Status Distribution:")
for status, count in sorted(status_counts.items()):
    pct = (count / len(all_rows)) * 100
    print(f"  - {status}: {count} ({pct:.1f}%)")

# خطوة 1: حذف DEPRECATED
print("\n🗑️  Step 2: Removing DEPRECATED screens...")
active_rows = [row for row in all_rows if row.get('Status') != 'DEPRECATED']
print(f"✓ Keeping {len(active_rows)} screens (removed {len(all_rows) - len(active_rows)} DEPRECATED)")

# خطوة 2: حذف Duplicates
print("\n🔍 Step 3: Checking for duplicates...")
screen_groups = defaultdict(list)
for row in active_rows:
    screen_id = row.get('ScreenId', '')
    if screen_id and screen_id != 'ScreenId':
        screen_groups[screen_id].append(row)

duplicates = {k: v for k, v in screen_groups.items() if len(v) > 1}
print(f"✓ Found {len(duplicates)} ScreenIds with duplicates")

# دمج Duplicates
print("\n🔀 Step 4: Merging duplicates...")
unique_rows = []
for screen_id, rows in screen_groups.items():
    if len(rows) == 1:
        unique_rows.append(rows[0])
    else:
        # دمج: أخذ أول صف ACTIVE أو أول صف
        active_variants = [r for r in rows if r.get('Status') == 'ACTIVE']
        if active_variants:
            merged = active_variants[0]
        else:
            merged = rows[0]
        
        # إثراء من الصفوف الأخرى
        for row in rows:
            for key, value in row.items():
                if value and not merged.get(key):
                    merged[key] = value
        
        unique_rows.append(merged)

print(f"✓ After deduplication: {len(unique_rows)} unique screens")

# خطوة 3: حذف Empty rows
print("\n🧹 Step 5: Removing empty rows...")
valid_rows = [
    row for row in unique_rows 
    if row.get('ScreenId') and row.get('ScreenId') != 'ScreenId'
]
print(f"✓ After removing empty: {len(valid_rows)} valid screens")

# حفظ الملف
print("\n💾 Step 6: Saving cleaned file...")
with open(screens_file, 'w', encoding='utf-8', newline='') as f:
    if valid_rows:
        fieldnames = list(valid_rows[0].keys())
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(valid_rows)

print(f"✅ Saved {len(valid_rows)} screens")

# Summary
print("\n" + "=" * 60)
print("✅ Task-16 COMPLETE!")
print("\n📊 Cleanup Summary:")
print(f"  - Original: {len(all_rows)} screens")
print(f"  - Removed DEPRECATED: {len(all_rows) - len(active_rows)} screens")
print(f"  - Removed duplicates: {len(active_rows) - len(unique_rows)} screens")
print(f"  - Removed empty: {len(unique_rows) - len(valid_rows)} screens")
print(f"  - Final: {len(valid_rows)} screens")
print(f"  - Reduction: {((len(all_rows) - len(valid_rows)) / len(all_rows)) * 100:.1f}%")
print("=" * 60)

print("\n✅ Master_SCREENS is now CLEAN and OPTIMIZED!")

