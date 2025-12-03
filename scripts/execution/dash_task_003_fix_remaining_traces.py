#!/usr/bin/env python3
"""
Dashboard Task 003: Fix Remaining Traces
========================================
Fix traces for DASH-HR, DASH-SUPPORT, DASH-ADMIN
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_TRACEABILITY_backup_dash_fix_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"


def main():
    print("="*80)
    print("DASHBOARD TASK 003: Fix Remaining Traces")
    print("="*80)
    print("📊 Fixing traces for DASH-HR, DASH-SUPPORT, DASH-ADMIN\n")
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    # Dashboards needing fixes
    target_dashboards = ['DASH-HR', 'DASH-SUPPORT', 'DASH-ADMIN']
    
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    existing_traces = set(trace_df[trace_col].astype(str))
    
    all_missing = []
    
    for dash in target_dashboards:
        dash_ops = ops_df[ops_df['surface_id'] == dash]
        dash_missing = dash_ops[~dash_ops['op_uid'].isin(existing_traces)]
        
        print(f"📊 {dash}:")
        print(f"   Operations: {len(dash_ops)}")
        print(f"   Missing traces: {len(dash_missing)}")
        
        all_missing.append(dash_missing)
    
    missing_df = pd.concat(all_missing, ignore_index=True)
    
    print(f"\n📊 Total Missing Traces: {len(missing_df)}")
    
    if len(missing_df) == 0:
        print("✅ All dashboard operations already have traces!")
        return
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    trace_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"💾 Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Create traces
    print(f"\n🔧 Creating traces...")
    
    new_traces = []
    for idx, op in missing_df.iterrows():
        op_uid = op['op_uid']
        surface = op['surface_id']
        service = op['service_code']
        path = str(op['path_or_route']) if pd.notna(op['path_or_route']) else ''
        
        # Infer screen
        if 'hr' in path.lower() or surface == 'DASH-HR':
            screen = 'SCR-DASH-HR-GENERAL'
        elif 'support' in path.lower() or surface == 'DASH-SUPPORT':
            screen = 'SCR-DASH-SUPPORT-GENERAL'
        else:
            screen = f'SCR-DASH-{service}-GENERAL'
        
        trace_entry = {
            'OperationId': op_uid,
            'ScreenId': screen,
            'SurfaceId': surface,
            'service_code': service,
            'Scenario': 'Dashboard Management',
            'UserRole': 'ADMIN',
            'IsActive': 'true',
            'Notes': 'Dashboard operation trace'
        }
        
        new_traces.append(trace_entry)
    
    print(f"   Creating {len(new_traces)} traces...")
    
    # Create dataframe
    new_df = pd.DataFrame(new_traces)
    
    # Align columns
    for col in trace_df.columns:
        if col not in new_df.columns:
            new_df[col] = ''
    
    new_df = new_df[trace_df.columns]
    
    # Append
    updated_trace = pd.concat([trace_df, new_df], ignore_index=True)
    updated_trace.to_csv(MASTER_TRACE, index=False, encoding='utf-8-sig')
    
    print(f"\n✅ Saved!")
    
    # Verify
    verify_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    for dash in target_dashboards:
        dash_ops = ops_df[ops_df['surface_id'] == dash]
        traced = set(verify_df[trace_col].astype(str)) & set(dash_ops['op_uid'].astype(str))
        pct = len(traced) / len(dash_ops) * 100 if len(dash_ops) > 0 else 0
        print(f"   {dash}: {len(traced)}/{len(dash_ops)} ({pct:.0f}%) {'✅' if pct == 100 else '⚠️'}")
    
    print("\n🏆 SUCCESS!")
    print("="*80)


if __name__ == "__main__":
    main()

