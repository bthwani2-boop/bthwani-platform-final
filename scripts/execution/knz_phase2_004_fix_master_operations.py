#!/usr/bin/env python3
"""
KNZ Phase 2 - Task 004: Fix Master_OPERATIONS op_uid
=====================================================
Fix all KNZ operation UIDs to use KNZ: prefix instead of GENERAL:
"""

import pandas as pd
from pathlib import Path

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
SERVICE_CODE = "KNZ"


def main():
    """Main execution"""
    print("=" * 80)
    print("KNZ PHASE 2 - TASK 004: Fix Master_OPERATIONS op_uid")
    print("=" * 80)
    
    # Load operations
    print("\n📥 Loading Master_OPERATIONS...")
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    
    print(f"✅ Loaded {len(ops_df)} operations")
    
    # Find KNZ operations
    knz_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    print(f"✅ Found {len(knz_ops)} KNZ operations")
    
    # Count operations with GENERAL: prefix
    general_prefix = knz_ops['op_uid'].astype(str).str.startswith('GENERAL:').sum()
    knz_prefix = knz_ops['op_uid'].astype(str).str.startswith('KNZ:').sum()
    
    print(f"\n📊 Current status:")
    print(f"  With GENERAL: prefix:    {general_prefix}")
    print(f"  With KNZ: prefix:        {knz_prefix}")
    
    # Fix all GENERAL: prefixes to KNZ:
    print(f"\n🔨 Fixing op_uid prefixes...")
    fixes_made = 0
    
    for idx, row in ops_df.iterrows():
        if row['service_code'] == SERVICE_CODE:
            op_uid = str(row['op_uid'])
            
            if op_uid.startswith('GENERAL:'):
                # Replace GENERAL: with KNZ:
                new_op_uid = op_uid.replace('GENERAL:', 'KNZ:', 1)
                ops_df.at[idx, 'op_uid'] = new_op_uid
                fixes_made += 1
    
    print(f"✅ Fixed {fixes_made} op_uid prefixes")
    
    # Save
    if fixes_made > 0:
        print(f"\n💾 Saving updated Master_OPERATIONS...")
        ops_df.to_csv(MASTER_OPS, index=False, encoding='utf-8-sig')
        print(f"✅ Saved {len(ops_df)} operations")
    
    # Verify
    knz_ops_updated = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    general_after = knz_ops_updated['op_uid'].astype(str).str.startswith('GENERAL:').sum()
    knz_after = knz_ops_updated['op_uid'].astype(str).str.startswith('KNZ:').sum()
    
    # Summary
    print("\n" + "=" * 80)
    print("✅ MASTER_OPERATIONS FIX COMPLETE")
    print("=" * 80)
    print(f"\n📊 RESULTS:")
    print(f"  Before:")
    print(f"    GENERAL: prefix:       {general_prefix}")
    print(f"    KNZ: prefix:           {knz_prefix}")
    print(f"  After:")
    print(f"    GENERAL: prefix:       {general_after}")
    print(f"    KNZ: prefix:           {knz_after}")
    print(f"  Fixes applied:           {fixes_made}")
    
    if general_after == 0 and knz_after == len(knz_ops):
        print(f"\n🏆 PERFECT - All KNZ operations now have correct prefix!")
    
    print("\n" + "=" * 80)
    
    return {
        "total_knz_ops": len(knz_ops),
        "fixes_made": fixes_made,
        "general_after": general_after,
        "knz_after": knz_after
    }


if __name__ == "__main__":
    main()

