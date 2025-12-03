#!/usr/bin/env python3
"""
KNZ Phase 2 - Task 005: Fix Service Classification
===================================================
Fix misclassified operations (WEBAPP ops wrongly labeled as KNZ)
"""

import pandas as pd
from pathlib import Path

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"


def main():
    """Main execution"""
    print("=" * 80)
    print("KNZ PHASE 2 - TASK 005: Fix Service Classification")
    print("=" * 80)
    
    # Load operations
    print("\n📥 Loading Master_OPERATIONS...")
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    
    # Find KNZ operations
    knz_ops = ops_df[ops_df['service_code'] == 'KNZ'].copy()
    print(f"✅ Current KNZ operations: {len(knz_ops)}")
    
    # Find operations without KNZ: prefix
    without_knz_prefix = knz_ops[~knz_ops['op_uid'].astype(str).str.startswith('KNZ:')].copy()
    print(f"✅ Without KNZ: prefix: {len(without_knz_prefix)}")
    
    # Check which ones actually have /knz/ in path
    with_knz_path = without_knz_prefix['path_or_route'].astype(str).str.contains('/knz/', case=False, na=False)
    actual_knz = without_knz_prefix[with_knz_path].copy()
    not_knz = without_knz_prefix[~with_knz_path].copy()
    
    print(f"\n📊 Analysis:")
    print(f"  With /knz/ in path (actual KNZ):  {len(actual_knz)}")
    print(f"  Without /knz/ in path (misclassified): {len(not_knz)}")
    
    # Fix actual_knz operations (add KNZ: prefix)
    print(f"\n🔨 Fixing {len(actual_knz)} actual KNZ operations...")
    fixes_knz = 0
    
    for idx in actual_knz.index:
        op_uid = ops_df.at[idx, 'op_uid']
        if ':' in op_uid:
            parts = op_uid.split(':', 1)
            new_op_uid = f"KNZ:{parts[1]}"
            ops_df.at[idx, 'op_uid'] = new_op_uid
            fixes_knz += 1
    
    print(f"✅ Fixed {fixes_knz} actual KNZ operations")
    
    # Fix misclassified operations (change service_code)
    print(f"\n🔨 Reclassifying {len(not_knz)} misclassified operations...")
    reclassified = 0
    
    for idx in not_knz.index:
        # Determine correct service from path
        path = str(ops_df.at[idx, 'path_or_route'])
        
        if '/webapp/' in path or path.startswith('/api/webapp/'):
            # These are actually WEBAPP operations, not tied to a specific service
            # Keep as general webapp operations
            ops_df.at[idx, 'service_code'] = 'WEBAPP'
            reclassified += 1
        elif '/amn' in path:
            ops_df.at[idx, 'service_code'] = 'AMN'
            reclassified += 1
        elif '/dsh' in path:
            ops_df.at[idx, 'service_code'] = 'DSH'
            reclassified += 1
        # Add more service detection as needed
    
    print(f"✅ Reclassified {reclassified} operations")
    
    # Save
    if fixes_knz > 0 or reclassified > 0:
        print(f"\n💾 Saving updated Master_OPERATIONS...")
        ops_df.to_csv(MASTER_OPS, index=False, encoding='utf-8-sig')
        print(f"✅ Saved {len(ops_df)} operations")
    
    # Verify
    final_knz = ops_df[ops_df['service_code'] == 'KNZ']
    knz_with_prefix = final_knz['op_uid'].astype(str).str.startswith('KNZ:').sum()
    
    # Summary
    print("\n" + "=" * 80)
    print("✅ SERVICE CLASSIFICATION FIX COMPLETE")
    print("=" * 80)
    print(f"\n📊 RESULTS:")
    print(f"  Before:")
    print(f"    Total KNZ operations:      {len(knz_ops)}")
    print(f"  After:")
    print(f"    Total KNZ operations:      {len(final_knz)}")
    print(f"    With KNZ: prefix:          {knz_with_prefix}")
    print(f"  Changes:")
    print(f"    Fixed KNZ prefix:          {fixes_knz}")
    print(f"    Reclassified to other:     {reclassified}")
    
    if len(final_knz) == knz_with_prefix:
        print(f"\n🏆 PERFECT - All KNZ operations now correctly classified!")
    
    print("\n" + "=" * 80)
    
    return {
        "initial_knz": len(knz_ops),
        "final_knz": len(final_knz),
        "fixes_knz": fixes_knz,
        "reclassified": reclassified
    }


if __name__ == "__main__":
    main()

