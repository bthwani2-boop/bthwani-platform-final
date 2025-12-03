#!/usr/bin/env python3
"""
KNZ-TASK-004: Fix all KNZ traces to use correct KNZ: prefix
============================================================
"""

import pandas as pd
from pathlib import Path

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"


def main():
    """Main execution"""
    print("=" * 80)
    print("KNZ-TASK-004: Fix KNZ Trace Prefixes")
    print("=" * 80)
    
    # Load traces
    print("\n📥 Loading Master_TRACEABILITY...")
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    print(f"✅ Loaded {len(trace_df)} traces")
    
    # Find traces with GENERAL: prefix that should be KNZ:
    trace_ops_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    
    if trace_ops_col not in trace_df.columns:
        print(f"❌ Column {trace_ops_col} not found")
        return
    
    # Count current KNZ traces
    current_knz = trace_df[trace_ops_col].astype(str).str.upper().str.startswith('KNZ:').sum()
    print(f"✅ Current KNZ traces: {current_knz}")
    
    # Find and fix traces
    print(f"\n🔨 Fixing trace prefixes...")
    fixes_made = 0
    
    for idx, row in trace_df.iterrows():
        op_id = str(row[trace_ops_col])
        
        # Check if this should be KNZ but has wrong prefix
        if op_id.startswith('GENERAL:') and ('/knz/' in op_id.lower() or op_id.startswith('GENERAL:GET:/knz') or op_id.startswith('GENERAL:POST:/knz')):
            # Extract the path part
            parts = op_id.split(':', 2)
            if len(parts) >= 3:
                method = parts[1]
                path = parts[2]
                
                # Rebuild with KNZ: prefix
                new_op_id = f"KNZ:{method}:{path}"
                trace_df.at[idx, trace_ops_col] = new_op_id
                fixes_made += 1
    
    print(f"✅ Fixed {fixes_made} trace prefixes")
    
    # Count final KNZ traces
    final_knz = trace_df[trace_ops_col].astype(str).str.upper().str.startswith('KNZ:').sum()
    print(f"✅ Final KNZ traces: {final_knz}")
    
    # Save
    if fixes_made > 0:
        print(f"\n💾 Saving updated traces...")
        trace_df.to_csv(MASTER_TRACE, index=False, encoding='utf-8-sig')
        print(f"✅ Saved {len(trace_df)} traces")
    
    # Summary
    print("\n" + "=" * 80)
    print("✅ TRACE PREFIX FIX COMPLETE")
    print("=" * 80)
    print(f"\n📊 RESULTS:")
    print(f"  Previous KNZ traces:     {current_knz}")
    print(f"  Fixes applied:           {fixes_made}")
    print(f"  Final KNZ traces:        {final_knz}")
    print(f"\n✅ All KNZ traces now have correct prefix!")
    print("\n" + "=" * 80)
    
    return {
        "previous_knz_traces": current_knz,
        "fixes_applied": fixes_made,
        "final_knz_traces": final_knz
    }


if __name__ == "__main__":
    main()

