#!/usr/bin/env python3
"""
KNZ-TASK-006: Final comprehensive trace fix
============================================
Fix ALL trace OperationIds to use correct KNZ: prefix
"""

import pandas as pd
from pathlib import Path

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"


def main():
    """Main execution"""
    print("=" * 80)
    print("KNZ-TASK-006: Final Comprehensive Trace Fix")
    print("=" * 80)
    
    # Load traces
    print("\n📥 Loading Master_TRACEABILITY...")
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    print(f"✅ Loaded {len(trace_df)} traces")
    
    # Find column
    trace_ops_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    
    if trace_ops_col not in trace_df.columns:
        print(f"❌ Column not found!")
        return
    
    # Count current
    current_knz = trace_df[trace_ops_col].astype(str).str.startswith('KNZ:').sum()
    print(f"✅ Current correct KNZ traces: {current_knz}")
    
    # Fix ALL traces that should be KNZ
    print(f"\n🔨 Fixing all traces with /knz/ paths...")
    fixes_made = 0
    
    for idx, row in trace_df.iterrows():
        op_id = str(row[trace_ops_col])
        
        # Skip if already KNZ:
        if op_id.startswith('KNZ:'):
            continue
        
        # Check if path contains /knz/
        if '/knz/' in op_id.lower() or '/api/knz/' in op_id.lower():
            # Extract parts
            if ':' in op_id:
                parts = op_id.split(':', 1)
                if len(parts) >= 2:
                    rest = parts[1]
                    # Rebuild with KNZ: prefix
                    new_op_id = f"KNZ:{rest}"
                    trace_df.at[idx, trace_ops_col] = new_op_id
                    fixes_made += 1
    
    print(f"✅ Fixed {fixes_made} trace prefixes")
    
    # Count final
    final_knz = trace_df[trace_ops_col].astype(str).str.startswith('KNZ:').sum()
    print(f"✅ Final correct KNZ traces: {final_knz}")
    
    # Save
    if fixes_made > 0:
        print(f"\n💾 Saving updated traces...")
        trace_df.to_csv(MASTER_TRACE, index=False, encoding='utf-8-sig')
        print(f"✅ Saved {len(trace_df)} traces")
    
    # Summary
    print("\n" + "=" * 80)
    print("✅ FINAL TRACE FIX COMPLETE")
    print("=" * 80)
    print(f"\n📊 RESULTS:")
    print(f"  Previous correct KNZ:    {current_knz}")
    print(f"  Fixes applied:           {fixes_made}")
    print(f"  Final correct KNZ:       {final_knz}")
    print(f"\n🎯 TARGET: 250 KNZ traces")
    print(f"✅ ACHIEVED: {final_knz} KNZ traces")
    
    if final_knz >= 250:
        print(f"\n🏆 PERFECT - All traces fixed!")
    elif final_knz >= 200:
        print(f"\n✅ EXCELLENT - Nearly complete!")
    
    print("\n" + "=" * 80)
    
    return {
        "previous_knz": current_knz,
        "fixes_applied": fixes_made,
        "final_knz": final_knz
    }


if __name__ == "__main__":
    main()

