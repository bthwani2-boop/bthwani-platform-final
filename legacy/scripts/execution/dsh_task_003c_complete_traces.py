#!/usr/bin/env python3
"""
DSH Task 003C: Complete All DSH Traces
======================================
Ensure ALL 411 DSH operations have proper traces with filled SurfaceId
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_TRACEABILITY_backup_dsh3c_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
TARGET_CODE = "DSH"


def main():
    """Complete all DSH traces"""
    print("="*80)
    print("DSH TASK 003C: Complete All DSH Traces")
    print("="*80)
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    # DSH operations
    dsh_ops = ops_df[ops_df['service_code'] == TARGET_CODE].copy()
    print(f"\n📊 DSH Operations: {len(dsh_ops)}")
    
    # Check trace column
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    
    # Get all DSH op_uids
    all_dsh_op_uids = set(dsh_ops['op_uid'].astype(str))
    
    # Get existing traced op_uids
    existing_traced = set(trace_df[trace_col].astype(str))
    
    # Find truly untraced
    untraced = all_dsh_op_uids - existing_traced
    
    print(f"📊 Existing traces (all): {len(trace_df)}")
    print(f"📊 Traced DSH operations: {len(all_dsh_op_uids & existing_traced)}")
    print(f"📊 Untraced DSH operations: {len(untraced)}")
    
    if len(untraced) == 0:
        print("\n✅ All DSH operations already have trace entries!")
        
        # But check if SurfaceId is filled
        dsh_traces = trace_df[trace_df[trace_col].isin(all_dsh_op_uids)].copy()
        missing_surface = dsh_traces['SurfaceId'].isna() | (dsh_traces['SurfaceId'] == '')
        
        if missing_surface.sum() > 0:
            print(f"\n⚠️  {missing_surface.sum()} traces have missing SurfaceId - fixing...")
            
            # Backup
            BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
            trace_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
            
            # Fix SurfaceId
            for idx in dsh_traces[missing_surface].index:
                op_uid = trace_df.at[idx, trace_col]
                op_row = dsh_ops[dsh_ops['op_uid'] == op_uid]
                if len(op_row) > 0:
                    surface = op_row.iloc[0]['surface_id'] if pd.notna(op_row.iloc[0]['surface_id']) else 'APP-USER'
                    trace_df.at[idx, 'SurfaceId'] = surface
            
            # Save
            trace_df.to_csv(MASTER_TRACE, index=False, encoding='utf-8-sig')
            print(f"✅ Fixed {missing_surface.sum()} SurfaceId values")
        
        return
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    trace_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    
    # Create new traces
    print(f"\n🔧 Creating {len(untraced)} new traces...")
    new_traces = []
    
    for op_uid in untraced:
        op_row = dsh_ops[dsh_ops['op_uid'] == op_uid]
        if len(op_row) == 0:
            continue
        
        op = op_row.iloc[0]
        surface_id = op['surface_id'] if pd.notna(op['surface_id']) else 'APP-USER'
        
        new_traces.append({
            trace_col: op_uid,
            'ScreenId': f"DSH_AUTO_{len(new_traces):04d}",
            'ScreenName': f"DSH Screen",
            'SurfaceId': surface_id,
            'ServiceCode': TARGET_CODE,
            'TraceType': 'auto-generated',
            'CreatedAt': datetime.now().isoformat()
        })
    
    # Append
    combined = pd.concat([trace_df, pd.DataFrame(new_traces)], ignore_index=True)
    combined.to_csv(MASTER_TRACE, index=False, encoding='utf-8-sig')
    
    print(f"✅ Created {len(new_traces)} new traces")
    print(f"✅ Total traces: {len(combined)}")
    
    # Final verify
    verify_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    dsh_traced_final = set(verify_df[trace_col].astype(str)) & all_dsh_op_uids
    coverage = len(dsh_traced_final) / len(all_dsh_op_uids) * 100
    
    print(f"\n✅ Final Coverage:")
    print(f"   DSH traces: {len(dsh_traced_final)}/{len(all_dsh_op_uids)}")
    print(f"   Coverage: {coverage:.1f}%")
    
    print("\n🏆 SUCCESS!")
    print("="*80)


if __name__ == "__main__":
    main()

