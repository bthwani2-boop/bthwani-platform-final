#!/usr/bin/env python3
"""
ARB Task 001: Refine Surface IDs
================================
Refine surface_id from generic "USER" to specific surfaces based on path patterns.
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_OPERATIONS_UNIVERSE_normalized_backup_arb1_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
SERVICE_CODE = "ARB"


def determine_surface_id(path):
    """Determine appropriate surface_id based on path"""
    path_lower = path.lower()
    
    # Admin operations
    if '/admin/' in path_lower:
        return 'DASH-ADMIN'
    
    # Support operations
    if '/support/' in path_lower:
        return 'DASH-SUPPORT'
    
    # Partner operations
    if '/partner/' in path_lower:
        return 'APP-PARTNER'
    
    # User operations (default)
    return 'APP-USER'


def main():
    """Refine surface IDs for ARB operations"""
    print("="*80)
    print("ARB TASK 001: Refine Surface IDs")
    print("="*80)
    print(f"Target: Refine surface_id from USER to specific surfaces")
    print(f"File: {MASTER_OPS.relative_to(REPO_ROOT)}")
    
    # Load data
    print("\n📥 Loading data...")
    df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    print(f"✅ Loaded {len(df)} total operations")
    
    # Find ARB operations with generic USER surface
    print("\n🔍 Finding ARB operations with generic USER surface...")
    arb_ops = df[
        (df['service_code'] == SERVICE_CODE) &
        (df['surface_id'] == 'USER')
    ].copy()
    
    print(f"Found {len(arb_ops)} ARB operations with USER surface")
    
    if len(arb_ops) == 0:
        print("✅ No operations need refinement!")
        return
    
    # Show sample before
    print("\n📋 Sample operations (Before):")
    for idx, row in arb_ops.head(10).iterrows():
        print(f"  {row['path_or_route']:<50} | surface_id={row['surface_id']}")
    
    # Create backup
    print(f"\n💾 Creating backup...")
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"✅ Backup saved: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Refine surface_ids
    print(f"\n🔧 Refining surface_ids...")
    refined_count = 0
    for idx in arb_ops.index:
        path = df.at[idx, 'path_or_route']
        new_surface = determine_surface_id(path)
        
        if new_surface != 'USER':
            df.at[idx, 'surface_id'] = new_surface
            refined_count += 1
    
    print(f"   Refined {refined_count} operations")
    
    # Show sample after
    print("\n📋 Sample operations (After):")
    for idx in arb_ops.index[:10]:
        path = df.at[idx, 'path_or_route']
        surface = df.at[idx, 'surface_id']
        print(f"  {path:<50} | surface_id={surface}")
    
    # Save updated data
    print(f"\n💾 Saving updated data...")
    df.to_csv(MASTER_OPS, index=False, encoding='utf-8-sig')
    print(f"✅ Saved: {MASTER_OPS.relative_to(REPO_ROOT)}")
    
    # Verify
    print(f"\n✅ Verification:")
    df_verify = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    arb_ops_verify = df_verify[df_verify['service_code'] == SERVICE_CODE]
    
    surface_counts = arb_ops_verify['surface_id'].value_counts()
    print(f"  Total ARB operations: {len(arb_ops_verify)}")
    print(f"  By Surface:")
    for surface, count in surface_counts.items():
        print(f"    {surface}: {count}")
    
    print("\n🏆 SUCCESS - Surface IDs refined!")
    
    print("\n" + "="*80)
    print(f"Task 001 Complete!")
    print(f"Refined: {refined_count} operations")
    print(f"Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    print("="*80)


if __name__ == "__main__":
    main()

