#!/usr/bin/env python3
"""
Dashboard Task 004: Fix DASH-PARTNER Surface IDs
================================================
⚠️ CRITICAL: DASH-PARTNER is internal dashboard, must have operations!
Fix surface_id for partner dashboard operations
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_OPERATIONS_backup_dash_partner_fix_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"


def main():
    print("="*80)
    print("DASHBOARD TASK 004: Fix DASH-PARTNER Surface IDs")
    print("="*80)
    print("⚠️  CRITICAL: DASH-PARTNER is internal dashboard!\n")
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    
    # Get DASH-PARTNER screens to understand expected operations
    surface_col = 'SurfaceId' if 'SurfaceId' in screens_df.columns else 'surface_id'
    dash_partner_screens = screens_df[screens_df[surface_col] == 'DASH-PARTNER']
    
    print(f"📊 DASH-PARTNER screens: {len(dash_partner_screens)}")
    
    # Extract paths from screens to find matching operations
    screen_paths = []
    if 'Path' in dash_partner_screens.columns:
        screen_paths = dash_partner_screens['Path'].dropna().unique().tolist()
    elif 'path' in dash_partner_screens.columns:
        screen_paths = dash_partner_screens['path'].dropna().unique().tolist()
    
    print(f"📊 Screen paths found: {len(screen_paths)}")
    
    # Find operations matching these paths
    operations_to_fix = []
    
    for path in screen_paths:
        if pd.notna(path) and path != '':
            # Find operations with this path
            matching_ops = ops_df[
                ops_df['path_or_route'].astype(str).str.contains(str(path).replace('{', '').replace('}', ''), case=False, na=False, regex=False)
            ]
            operations_to_fix.append(matching_ops)
    
    # Also find operations with "partner" in path that are currently ADMIN or PARTNER
    # but should be DASH-PARTNER (internal dashboard context)
    partner_admin_ops = ops_df[
        (ops_df['surface_id'].isin(['ADMIN', 'DASH-ADMIN', 'PARTNER'])) &
        (
            ops_df['path_or_route'].astype(str).str.contains('/partner/dashboard|/dashboard/partner|/admin/partner', case=False, na=False, regex=True) |
            ops_df['op_uid'].astype(str).str.contains('PARTNER.*dashboard|dashboard.*partner', case=False, na=False, regex=True)
        )
    ]
    
    operations_to_fix.append(partner_admin_ops)
    
    # Combine and deduplicate
    if operations_to_fix:
        ops_to_fix = pd.concat(operations_to_fix).drop_duplicates(subset=['op_uid'])
    else:
        ops_to_fix = pd.DataFrame()
    
    print(f"\n📊 Operations to reassign to DASH-PARTNER: {len(ops_to_fix)}")
    
    if len(ops_to_fix) == 0:
        print("\nℹ️  No operations found to reassign.")
        print("   Possible reasons:")
        print("   1. DASH-PARTNER uses operations via indirect calls")
        print("   2. Operations already correctly assigned")
        print("   3. Dashboard not yet implemented in backend")
        print("\n✅ Current state might be correct!")
        return
    
    # Show what will be changed
    print(f"\n📋 Operations to reassign:")
    for idx, op in ops_to_fix.head(15).iterrows():
        print(f"   {op['op_uid'][:60]}... [{op['surface_id']} → DASH-PARTNER]")
    
    if len(ops_to_fix) > 15:
        print(f"   ... ({len(ops_to_fix)} total)")
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    ops_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"\n💾 Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Fix surface_id
    print(f"\n🔧 Reassigning to DASH-PARTNER...")
    for idx in ops_to_fix.index:
        ops_df.at[idx, 'surface_id'] = 'DASH-PARTNER'
    
    # Save
    ops_df.to_csv(MASTER_OPS, index=False, encoding='utf-8-sig')
    print(f"✅ Saved!")
    
    # Verify
    verify_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    dash_partner_ops = verify_df[verify_df['surface_id'] == 'DASH-PARTNER']
    
    print(f"\n✅ Verification:")
    print(f"   DASH-PARTNER operations: {len(dash_partner_ops)}")
    print(f"   DASH-PARTNER screens: {len(dash_partner_screens)}")
    
    print("\n🏆 SUCCESS!")
    print("="*80)


if __name__ == "__main__":
    main()

