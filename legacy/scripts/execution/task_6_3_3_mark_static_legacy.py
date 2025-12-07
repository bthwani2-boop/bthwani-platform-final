#!/usr/bin/env python3
"""
Task 6.3.3 - Mark STATIC/LEGACY Screens
========================================
Goal: Add screen_type column and mark STATIC/LEGACY screens

Actions:
1. Add 'screen_type' column
2. Mark 4 STATIC screens
3. Prepare for future LEGACY marking
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def mark_static_legacy_screens():
    """Mark STATIC and LEGACY screens"""
    print_section("MARKING STATIC/LEGACY SCREENS")
    
    # Load
    df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    print(f"\n📊 Total Screens: {len(df)}")
    
    # Load classification
    class_file = REPO_ROOT / "reports/task_6_3_1_screen_classification.json"
    with open(class_file, 'r', encoding='utf-8') as f:
        classification = json.load(f)
    
    # Add screen_type column
    if 'screen_type' not in df.columns:
        df['screen_type'] = 'ACTIVE'  # Default
        print(f"✅ Added 'screen_type' column")
    
    # Get STATIC screens
    static_screens = [c['screen_id'] for c in classification['classifications'] if c['category'] == 'STATIC']
    
    print(f"\n📊 STATIC Screens to mark: {len(static_screens)}")
    
    # Mark STATIC
    screen_col = 'ScreenId' if 'ScreenId' in df.columns else 'screen_id'
    for screen_id in static_screens:
        df.loc[df[screen_col] == screen_id, 'screen_type'] = 'STATIC'
    
    # Count
    static_count = len(df[df['screen_type'] == 'STATIC'])
    active_count = len(df[df['screen_type'] == 'ACTIVE'])
    legacy_count = len(df[df['screen_type'] == 'LEGACY'])
    
    print(f"\n✅ Marked:")
    print(f"   STATIC: {static_count}")
    print(f"   ACTIVE: {active_count}")
    print(f"   LEGACY: {legacy_count}")
    
    # Save
    df.to_csv(MASTER_SCREENS, index=False, encoding='utf-8-sig')
    print(f"\n💾 Saved: {MASTER_SCREENS.relative_to(REPO_ROOT)}")
    
    return {
        'static': static_count,
        'active': active_count,
        'legacy': legacy_count
    }


def main():
    """Main execution"""
    print("="*80)
    print("TASK 6.3.3 - MARK STATIC/LEGACY SCREENS")
    print("="*80)
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    results = mark_static_legacy_screens()
    
    # Summary
    print_section("TASK 6.3.3 SUMMARY")
    
    print(f"\n🎊 SUCCESS!")
    print(f"   STATIC Screens: {results['static']}")
    print(f"   ACTIVE Screens: {results['active']}")
    print(f"   LEGACY Screens: {results['legacy']}")
    
    print(f"\n✅ Next: Task 6.3.4 (Link MainEndpoint)")
    print("="*80)


if __name__ == "__main__":
    main()

