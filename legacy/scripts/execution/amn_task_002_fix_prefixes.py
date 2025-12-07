#!/usr/bin/env python3
"""
AMN-TASK-002: Fix AMN Operation Prefixes
=========================================
Ensure all remaining AMN operations have AMN: prefix
"""

import pandas as pd
from pathlib import Path

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
SERVICE_CODE = "AMN"


def main():
    """Main execution"""
    print("=" * 80)
    print("AMN-TASK-002: Fix AMN Operation Prefixes")
    print("=" * 80)
    
    # Load operations
    print("\n📥 Loading Master_OPERATIONS...")
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    
    # Filter AMN operations
    amn_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    print(f"✅ Current AMN operations: {len(amn_ops)}")
    
    # Count prefix status
    with_amn = amn_ops['op_uid'].astype(str).str.startswith('AMN:').sum()
    without_amn = len(amn_ops) - with_amn
    
    print(f"\n📊 Prefix Status:")
    print(f"   With AMN: prefix:     {with_amn}")
    print(f"   Without AMN: prefix:  {without_amn}")
    
    # Fix prefixes
    if without_amn > 0:
        print(f"\n🔨 Fixing {without_amn} operation prefixes...")
        fixes_made = 0
        
        for idx, row in ops_df.iterrows():
            if row['service_code'] == SERVICE_CODE:
                op_uid = str(row['op_uid'])
                
                if not op_uid.startswith('AMN:'):
                    # Extract method and path
                    if ':' in op_uid:
                        parts = op_uid.split(':', 1)
                        if len(parts) >= 2:
                            rest = parts[1]
                            new_op_uid = f"AMN:{rest}"
                        else:
                            new_op_uid = f"AMN:{op_uid}"
                    else:
                        new_op_uid = f"AMN:{op_uid}"
                    
                    ops_df.at[idx, 'op_uid'] = new_op_uid
                    fixes_made += 1
        
        print(f"✅ Fixed {fixes_made} operation prefixes")
        
        # Save
        print(f"\n💾 Saving updated Master_OPERATIONS...")
        ops_df.to_csv(MASTER_OPS, index=False, encoding='utf-8-sig')
        print(f"✅ Saved {len(ops_df)} operations")
    else:
        print(f"\n✅ All AMN operations already have correct prefix!")
    
    # Verify
    amn_ops_final = ops_df[ops_df['service_code'] == SERVICE_CODE]
    final_with_amn = amn_ops_final['op_uid'].astype(str).str.startswith('AMN:').sum()
    
    # Summary
    print("\n" + "=" * 80)
    print("✅ PREFIX FIX COMPLETE")
    print("=" * 80)
    print(f"\n📊 RESULTS:")
    print(f"  AMN Operations:        {len(amn_ops_final)}")
    print(f"  With AMN: prefix:      {final_with_amn} (100%)")
    print(f"  Fixes Applied:         {fixes_made if without_amn > 0 else 0}")
    print(f"\n🏆 All AMN operations now have correct AMN: prefix!")
    print("\n" + "=" * 80)
    
    return {
        "total_amn_ops": len(amn_ops_final),
        "with_prefix": final_with_amn,
        "fixes_applied": fixes_made if without_amn > 0 else 0
    }


if __name__ == "__main__":
    main()

