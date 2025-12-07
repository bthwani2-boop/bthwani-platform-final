#!/usr/bin/env python3
"""
KWD Task 005: Fix Missing Surface IDs
=====================================
Add surface_id to 8 operations based on path patterns.
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_OPERATIONS_UNIVERSE_normalized_backup_kwd5_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
SERVICE_CODE = "KWD"


def determine_surface_id(path, method):
    """Determine appropriate surface_id based on path"""
    path_lower = path.lower()
    
    # Admin operations
    if '/admin/' in path_lower:
        return 'DASH-ADMIN'
    
    # Support operations
    if '/support/' in path_lower:
        return 'DASH-SUPPORT'
    
    # Public operations (app/web)
    if '/search' in path_lower:
        return 'APP-USER'  # Search available in both, but primary is APP-USER
    
    if '/applications' in path_lower or '/favorites' in path_lower or '/favorite' in path_lower:
        return 'APP-USER'  # User-specific features
    
    # Default CRUD operations
    if method in ['POST', 'PATCH', 'DELETE']:
        return 'APP-USER'  # Write operations only in app
    elif method == 'GET':
        return 'APP-USER'  # Default to app for GET
    
    return 'APP-USER'


def main():
    """Fix missing surface_ids"""
    print("="*80)
    print("KWD TASK 005: Fix Missing Surface IDs")
    print("="*80)
    print(f"Target: Add surface_id to operations without it")
    print(f"File: {MASTER_OPS.relative_to(REPO_ROOT)}")
    
    # Load data
    print("\n📥 Loading data...")
    df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    print(f"✅ Loaded {len(df)} total operations")
    
    # Find KWD operations without surface_id
    print("\n🔍 Finding operations without surface_id...")
    kwd_ops = df[df['service_code'] == SERVICE_CODE].copy()
    missing_surface = kwd_ops[
        kwd_ops['surface_id'].isna() | 
        (kwd_ops['surface_id'] == '')
    ]
    
    print(f"Found {len(missing_surface)} operations without surface_id")
    
    if len(missing_surface) == 0:
        print("✅ All operations have surface_id!")
        return
    
    # Show operations before
    print("\n📋 Operations (Before):")
    for idx, row in missing_surface.iterrows():
        print(f"  {row['op_uid']} | surface_id={row['surface_id']}")
    
    # Create backup
    print(f"\n💾 Creating backup...")
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"✅ Backup saved: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Fix surface_ids
    print(f"\n🔧 Fixing surface_ids...")
    for idx in missing_surface.index:
        path = df.at[idx, 'path_or_route']
        method = df.at[idx, 'http_method']
        
        surface_id = determine_surface_id(path, method)
        df.at[idx, 'surface_id'] = surface_id
        
        print(f"  {df.at[idx, 'op_uid']} → {surface_id}")
    
    # Save updated data
    print(f"\n💾 Saving updated data...")
    df.to_csv(MASTER_OPS, index=False, encoding='utf-8-sig')
    print(f"✅ Saved: {MASTER_OPS.relative_to(REPO_ROOT)}")
    
    # Verify
    print(f"\n✅ Verification:")
    df_verify = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    kwd_ops_verify = df_verify[df_verify['service_code'] == SERVICE_CODE]
    with_surface = len(kwd_ops_verify[kwd_ops_verify['surface_id'].notna() & (kwd_ops_verify['surface_id'] != '')])
    without_surface = len(kwd_ops_verify) - with_surface
    
    print(f"  Total KWD operations: {len(kwd_ops_verify)}")
    print(f"  With surface_id: {with_surface} ({with_surface / len(kwd_ops_verify) * 100:.1f}%)")
    print(f"  Without surface_id: {without_surface} (should be 0)")
    
    if without_surface == 0:
        print("\n🏆 SUCCESS - All KWD operations have surface_id!")
    else:
        print("\n⚠️  WARNING - Some operations still missing surface_id")
    
    print("\n" + "="*80)
    print(f"Task 005 Complete!")
    print(f"Fixed: {len(missing_surface)} operations")
    print(f"Coverage: {with_surface}/{len(kwd_ops_verify)} ({with_surface / len(kwd_ops_verify) * 100:.1f}%)")
    print("="*80)


if __name__ == "__main__":
    main()

