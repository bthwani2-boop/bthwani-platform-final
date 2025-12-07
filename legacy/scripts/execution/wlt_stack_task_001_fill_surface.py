#!/usr/bin/env python3
"""
WLT Stack Task 001: Fill Missing Surface IDs
============================================
Fill 3 missing surface_id values
⚠️ FINANCIAL SERVICE - Verify carefully
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_OPERATIONS_UNIVERSE_normalized_backup_wlt_stack1_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
TARGET_CODE = "WLT"


def determine_surface(path):
    """Determine surface from path"""
    path_lower = path.lower()
    
    if '/admin/' in path_lower or '/services/' in path_lower:
        return 'DASH-ADMIN'
    if '/partner/' in path_lower or '/portal/' in path_lower:
        return 'APP-PARTNER'
    if '/webapp/' in path_lower:
        return 'WEBAPP'
    if '/captain/' in path_lower or '/earnings' in path_lower or '/payout' in path_lower:
        return 'APP-CAPTAIN'
    
    return 'APP-USER'


def main():
    """Fill missing surface_id"""
    print("="*80)
    print("WLT STACK TASK 001: Fill Missing Surface IDs")
    print("="*80)
    print("⚠️  FINANCIAL SERVICE - Extra validation")
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    
    wlt_ops = ops_df[ops_df['service_code'] == TARGET_CODE].copy()
    wlt_missing_surface = wlt_ops[wlt_ops['surface_id'].isna() | (wlt_ops['surface_id'] == '')].copy()
    
    print(f"\n📊 WLT operations: {len(wlt_ops)}")
    print(f"📊 Missing surface_id: {len(wlt_missing_surface)}")
    
    if len(wlt_missing_surface) == 0:
        print("✅ All WLT operations have surface_id!")
        return
    
    # Show operations
    print(f"\n📋 Operations needing surface_id:")
    for idx, op in wlt_missing_surface.iterrows():
        print(f"   {op['op_uid']}: {op['path_or_route']}")
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    ops_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    
    # Fill
    print(f"\n🔧 Filling surface_id...")
    for idx in wlt_missing_surface.index:
        path = ops_df.at[idx, 'path_or_route']
        surface = determine_surface(path)
        ops_df.at[idx, 'surface_id'] = surface
        print(f"   {ops_df.at[idx, 'op_uid']}: → {surface}")
    
    # Save
    ops_df.to_csv(MASTER_OPS, index=False, encoding='utf-8-sig')
    print(f"\n✅ Saved!")
    
    # Verify
    verify_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    wlt_verify = verify_df[verify_df['service_code'] == TARGET_CODE]
    with_surface = len(wlt_verify[wlt_verify['surface_id'].notna() & (wlt_verify['surface_id'] != '')])
    
    print(f"\n✅ Verification:")
    print(f"   With surface_id: {with_surface}/{len(wlt_verify)} ({with_surface/len(wlt_verify)*100:.1f}%)")
    
    print("\n🏆 SUCCESS!")
    print("="*80)


if __name__ == "__main__":
    main()

