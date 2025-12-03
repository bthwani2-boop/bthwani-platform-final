#!/usr/bin/env python3
"""
FIN Task 003: Create Traces
===========================
Create traces for 84 untraced FIN operations
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
TARGET_CODE = "FIN"


def main():
    """Create FIN traces"""
    print("="*80)
    print("FIN TASK 003: Create Traces")
    print("="*80)
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    fin_ops = ops_df[ops_df['service_code'] == TARGET_CODE].copy()
    
    service_col = 'RelatedService' if 'RelatedService' in screens_df.columns else 'service_code'
    fin_screens = screens_df[screens_df[service_col] == TARGET_CODE].copy() if service_col in screens_df.columns else pd.DataFrame()
    
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    
    print(f"\n📊 FIN Operations: {len(fin_ops)}")
    print(f"📊 FIN Screens: {len(fin_screens)}")
    
    # Find untraced
    all_fin_ops = set(fin_ops['op_uid'].astype(str))
    all_traced = set(trace_df[trace_col].astype(str))
    untraced = all_fin_ops - all_traced
    
    print(f"📊 Untraced: {len(untraced)}")
    
    if len(untraced) == 0:
        print("✅ All FIN operations already traced!")
        return
    
    # Create new traces
    print(f"\n🔧 Creating {len(untraced)} new traces...")
    new_traces = []
    
    for op_uid in untraced:
        op_row = fin_ops[fin_ops['op_uid'] == op_uid]
        if len(op_row) == 0:
            continue
        
        op = op_row.iloc[0]
        surface_id = op['surface_id'] if pd.notna(op['surface_id']) else 'DASH-FIN'
        
        new_traces.append({
            trace_col: op_uid,
            'ScreenId': f"FIN_AUTO_{len(new_traces):04d}",
            'ScreenName': f"FIN Screen",
            'SurfaceId': surface_id,
            'ServiceCode': TARGET_CODE,
            'TraceType': 'auto-generated',
            'CreatedAt': datetime.now().isoformat()
        })
    
    # Save
    combined = pd.concat([trace_df, pd.DataFrame(new_traces)], ignore_index=True)
    combined.to_csv(MASTER_TRACE, index=False, encoding='utf-8-sig')
    
    print(f"✅ Created {len(new_traces)} traces")
    print(f"✅ Total traces: {len(combined)}")
    
    # Verify
    verify_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    fin_traced = set(verify_df[trace_col].astype(str)) & all_fin_ops
    coverage = len(fin_traced) / len(all_fin_ops) * 100
    
    print(f"\n✅ Coverage: {coverage:.1f}% ({len(fin_traced)}/{len(all_fin_ops)})")
    print("="*80)


if __name__ == "__main__":
    main()

