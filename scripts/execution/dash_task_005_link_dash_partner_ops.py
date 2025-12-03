#!/usr/bin/env python3
"""
Dashboard Task 005: Link DASH-PARTNER Operations
================================================
⚠️ CRITICAL: Link all partner dashboard operations from screens
DASH-PARTNER = Internal partner dashboard (not external portal)
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_OPERATIONS_backup_dash_partner_link_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"


def main():
    print("="*80)
    print("DASHBOARD TASK 005: Link DASH-PARTNER Operations")
    print("="*80)
    print("⚠️  CRITICAL: DASH-PARTNER is internal dashboard!\n")
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    
    # Get DASH-PARTNER screens
    surface_col = 'SurfaceId' if 'SurfaceId' in screens_df.columns else 'surface_id'
    dash_partner_screens = screens_df[screens_df[surface_col] == 'DASH-PARTNER']
    
    print(f"📊 DASH-PARTNER screens: {len(dash_partner_screens)}")
    
    # Extract expected paths from screens
    path_col = 'MainEndpoint' if 'MainEndpoint' in dash_partner_screens.columns else 'Path' if 'Path' in dash_partner_screens.columns else 'path'
    expected_paths = dash_partner_screens[path_col].dropna().unique().tolist() if path_col in dash_partner_screens.columns else []
    
    print(f"📊 Expected paths: {len(expected_paths)}")
    
    if len(expected_paths) == 0:
        print("⚠️  No paths found in screens!")
        return
    
    # Show sample paths
    print(f"\n📋 Sample expected paths:")
    for path in expected_paths[:10]:
        print(f"   {path}")
    
    # Find operations matching these paths
    # Current surface_id might be PARTNER, USER, ADMIN, etc.
    operations_to_reassign = []
    
    for path in expected_paths:
        # Clean path for matching (remove {params})
        clean_path = str(path).replace('{', '').replace('}', '')
        
        # Find matching operations
        matching = ops_df[
            ops_df['path_or_route'].astype(str).str.contains(clean_path, case=False, na=False, regex=False)
        ]
        
        # Filter out already DASH-PARTNER
        matching = matching[matching['surface_id'] != 'DASH-PARTNER']
        
        operations_to_reassign.append(matching)
    
    if operations_to_reassign:
        ops_to_reassign = pd.concat(operations_to_reassign).drop_duplicates(subset=['op_uid'])
    else:
        ops_to_reassign = pd.DataFrame()
    
    print(f"\n📊 Operations to reassign: {len(ops_to_reassign)}")
    
    if len(ops_to_reassign) == 0:
        print("✅ No operations to reassign (or paths don't match exactly)")
        
        # Try broader search
        print(f"\n🔍 Trying broader partner search...")
        broad_partner = ops_df[
            (ops_df['path_or_route'].astype(str).str.contains('/partner/', case=False, na=False)) &
            (ops_df['surface_id'].isin(['PARTNER', 'USER', 'ADMIN']))
        ]
        
        print(f"   Found {len(broad_partner)} /partner/ operations in PARTNER/USER/ADMIN surfaces")
        
        if len(broad_partner) > 0:
            print(f"\n📋 These should likely be DASH-PARTNER (internal dashboard):")
            for idx, op in broad_partner.head(20).iterrows():
                print(f"   {op['op_uid'][:65]}... [{op['surface_id']}]")
            
            ops_to_reassign = broad_partner
        else:
            return
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    ops_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"\n💾 Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Reassign
    print(f"\n🔧 Reassigning {len(ops_to_reassign)} operations to DASH-PARTNER...")
    
    for idx in ops_to_reassign.index:
        old_surface = ops_df.at[idx, 'surface_id']
        ops_df.at[idx, 'surface_id'] = 'DASH-PARTNER'
        
        if len(ops_to_reassign) <= 25:
            print(f"   {ops_df.at[idx, 'op_uid'][:50]}... [{old_surface} → DASH-PARTNER]")
    
    if len(ops_to_reassign) > 25:
        print(f"   ... ({len(ops_to_reassign)} total)")
    
    # Save
    ops_df.to_csv(MASTER_OPS, index=False, encoding='utf-8-sig')
    print(f"\n✅ Saved!")
    
    # Verify
    verify_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    dash_partner_ops = verify_df[verify_df['surface_id'] == 'DASH-PARTNER']
    
    print(f"\n✅ Verification:")
    print(f"   DASH-PARTNER operations: {len(dash_partner_ops)}")
    print(f"   DASH-PARTNER screens: {len(dash_partner_screens)}")
    print(f"   Ratio: {len(dash_partner_ops)/len(dash_partner_screens):.1f} ops/screen")
    
    print("\n🏆 SUCCESS - DASH-PARTNER now has operations!")
    print("="*80)


if __name__ == "__main__":
    main()

