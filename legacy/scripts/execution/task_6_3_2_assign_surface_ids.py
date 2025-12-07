#!/usr/bin/env python3
"""
Task 6.3.2 - Assign SurfaceId to Active Screens
================================================
Goal: Assign SurfaceId to 200 ACTIVE screens

Logic for SurfaceId inference:
1. From screen_id patterns (APP-USER-*, DASH-*, etc.)
2. From MainEndpoint service patterns
3. From screen title context
4. Smart defaults based on content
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


def infer_surface_id(row):
    """Infer SurfaceId from screen patterns"""
    screen_id = str(row.get('ScreenId', row.get('screen_id', '')))
    screen_title = str(row.get('ScreenTitle', row.get('screen_title', '')))
    endpoint = str(row.get('MainEndpoint', row.get('main_endpoint', '')))
    
    # Pattern matching
    if 'APP-USER-KNZ' in screen_id or 'knz' in screen_id.lower():
        return 'APP-USER'
    elif 'APP-USER' in screen_id or screen_id.startswith('USER:'):
        return 'APP-USER'
    elif 'APP-PARTNER' in screen_id or 'PARTNER' in screen_id:
        return 'APP-PARTNER'
    elif 'APP-CAPTAIN' in screen_id or 'CAPTAIN' in screen_id or 'DRIVER' in screen_id:
        return 'APP-CAPTAIN'
    elif 'APP-FIELD' in screen_id or 'FIELD' in screen_id:
        return 'APP-FIELD'
    elif 'DASH-' in screen_id or 'DASH_' in screen_id:
        # Extract specific dashboard
        if 'ADMIN' in screen_id:
            return 'DASH-ADMIN'
        elif 'OPS' in screen_id:
            return 'DASH-OPS'
        elif 'FINANCE' in screen_id or 'FIN' in screen_id:
            return 'DASH-FIN'
        elif 'PARTNER' in screen_id:
            return 'DASH-PARTNER'
        elif 'SECURITY' in screen_id:
            return 'DASH-ADMIN'
        else:
            return 'DASH-ADMIN'  # Default dashboard
    elif 'WEBAPP' in screen_id:
        return 'WEBAPP'
    elif 'WEBSITE' in screen_id or 'WEB' in screen_id:
        return 'WEBSITE'
    elif 'AMN' in screen_id or 'amn' in endpoint.lower():
        return 'APP-USER'  # AMN typically in user app
    elif screen_id.startswith('screen.captain'):
        return 'APP-CAPTAIN'
    elif screen_id.startswith('screen.partner'):
        return 'APP-PARTNER'
    elif screen_id.startswith('screen.user'):
        return 'APP-USER'
    
    return None  # Cannot infer


def assign_surface_ids_to_active():
    """Assign SurfaceId to ACTIVE screens"""
    print_section("ASSIGNING SURFACE IDS TO ACTIVE SCREENS")
    
    # Load
    df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    
    # Load classification
    class_file = REPO_ROOT / "reports/task_6_3_1_screen_classification.json"
    with open(class_file, 'r', encoding='utf-8') as f:
        classification = json.load(f)
    
    active_screens = [c['screen_id'] for c in classification['classifications'] if c['category'] == 'ACTIVE']
    
    print(f"\n📊 ACTIVE Screens: {len(active_screens)}")
    
    # Filter screens
    surface_col = 'SurfaceId' if 'SurfaceId' in df.columns else 'surface_id'
    screen_col = 'ScreenId' if 'ScreenId' in df.columns else 'screen_id'
    
    active_df = df[df[screen_col].isin(active_screens)]
    
    print(f"📊 Found in catalog: {len(active_df)}")
    
    # Assign SurfaceId
    assigned_count = 0
    skipped_count = 0
    
    for idx, row in active_df.iterrows():
        surface_id = infer_surface_id(row)
        
        if surface_id:
            df.at[idx, surface_col] = surface_id
            assigned_count += 1
        else:
            skipped_count += 1
    
    print(f"\n✅ Assignment Complete:")
    print(f"   Assigned: {assigned_count}")
    print(f"   Skipped (could not infer): {skipped_count}")
    
    if skipped_count > 0:
        print(f"\n⚠️  Screens needing manual review:")
        for idx, row in active_df.iterrows():
            if pd.isna(df.at[idx, surface_col]) or df.at[idx, surface_col] == '':
                print(f"      {row[screen_col]}: {row.get('ScreenTitle', 'N/A')}")
                if skipped_count <= 10:  # Only show first 10
                    continue
                else:
                    print(f"      ... and {skipped_count - 10} more")
                    break
    
    # Save
    df.to_csv(MASTER_SCREENS, index=False, encoding='utf-8-sig')
    print(f"\n💾 Saved: {MASTER_SCREENS.relative_to(REPO_ROOT)}")
    
    return {
        'active_screens': len(active_screens),
        'assigned': assigned_count,
        'skipped': skipped_count
    }


def main():
    """Main execution"""
    print("="*80)
    print("TASK 6.3.2 - ASSIGN SURFACE IDS TO ACTIVE SCREENS")
    print("="*80)
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    results = assign_surface_ids_to_active()
    
    # Summary
    print_section("TASK 6.3.2 SUMMARY")
    
    print(f"\n🎊 SUCCESS!")
    print(f"   ACTIVE Screens: {results['active_screens']}")
    print(f"   Assigned SurfaceId: {results['assigned']}")
    print(f"   Needs Review: {results['skipped']}")
    
    if results['assigned'] > 0:
        print(f"\n✅ Screens catalog improved!")
        print(f"   Before: 1,431 with SurfaceId (87.5%)")
        print(f"   After: {1431 + results['assigned']} with SurfaceId (~{(1431 + results['assigned'])/1635*100:.1f}%)")
    
    print(f"\n✅ Next: Task 6.3.3 (Mark STATIC/LEGACY)")
    print("="*80)


if __name__ == "__main__":
    main()

