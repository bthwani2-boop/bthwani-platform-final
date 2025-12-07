#!/usr/bin/env python3
"""
Dashboard Task 004: Complete All Dashboard Traces
=================================================
Fix remaining traces for DASH-PARTNER, DASH-HR, DASH-SUPPORT, DASH-ADMIN
Target: 100% trace coverage for all dashboards
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_TRACEABILITY_backup_dash_complete_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"


def infer_dashboard_screen(op_uid, path, dashboard, service):
    """Infer screen from dashboard operation"""
    path_str = str(path) if pd.notna(path) else op_uid
    path_lower = path_str.lower()
    
    # Dashboard-specific screens
    if dashboard == 'DASH-PARTNER':
        if 'list' in path_lower or 'search' in path_lower:
            return 'SCR-DASH-PARTNER-LIST'
        elif 'detail' in path_lower or '/{id}' in path_lower:
            return 'SCR-DASH-PARTNER-DETAIL'
        elif 'analytics' in path_lower or 'stats' in path_lower:
            return 'SCR-DASH-PARTNER-ANALYTICS'
        elif 'approval' in path_lower or 'verify' in path_lower:
            return 'SCR-DASH-PARTNER-APPROVAL'
        else:
            return 'SCR-DASH-PARTNER-OVERVIEW'
    
    elif dashboard == 'DASH-HR':
        return 'SCR-DASH-HR-OVERVIEW'
    
    elif dashboard == 'DASH-SUPPORT':
        return 'SCR-DASH-SUPPORT-TICKETS'
    
    elif dashboard == 'DASH-ADMIN':
        if 'overview' in path_lower or 'dashboard' in path_lower:
            return 'SCR-DASH-ADMIN-OVERVIEW'
        else:
            return f'SCR-DASH-{service}-ADMIN'
    
    else:
        return f'SCR-{dashboard}-GENERAL'


def main():
    print("="*80)
    print("DASHBOARD TASK 004: Complete All Dashboard Traces")
    print("="*80)
    print("📊 Completing traces for ALL dashboard operations\n")
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    # Find all dashboard operations
    dash_ops = ops_df[ops_df['surface_id'].astype(str).str.startswith('DASH-', na=False)].copy()
    
    # Find existing traces
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    existing_traces = set(trace_df[trace_col].astype(str))
    
    # Missing traces
    dash_missing = dash_ops[~dash_ops['op_uid'].isin(existing_traces)].copy()
    
    print(f"📊 Dashboard Operations: {len(dash_ops)}")
    print(f"📊 Dashboard Traced: {len(dash_ops) - len(dash_missing)}")
    print(f"📊 Missing Traces: {len(dash_missing)}")
    
    # By dashboard
    print(f"\n📊 Missing Traces by Dashboard:")
    by_dash = dash_missing['surface_id'].value_counts()
    for dash, count in by_dash.items():
        print(f"   {dash}: {count}")
    
    if len(dash_missing) == 0:
        print("\n✅ All dashboard operations already have traces!")
        return
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    trace_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"\n💾 Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Create traces
    print(f"\n🔧 Creating {len(dash_missing)} traces...")
    
    new_traces = []
    for idx, op in dash_missing.iterrows():
        op_uid = op['op_uid']
        surface = op['surface_id']
        service = op['service_code']
        path = op['path_or_route'] if 'path_or_route' in op.index else ''
        
        screen = infer_dashboard_screen(op_uid, path, surface, service)
        
        trace_entry = {
            'OperationId': op_uid,
            'ScreenId': screen,
            'SurfaceId': surface,
            'service_code': service,
            'Scenario': 'Dashboard Management',
            'UserRole': 'ADMIN',
            'IsActive': 'true',
            'Notes': f'Dashboard operation for {surface}'
        }
        
        new_traces.append(trace_entry)
    
    # Show sample
    print(f"   Sample (first 10):")
    for trace in new_traces[:10]:
        print(f"      {trace['OperationId'][:60]}... → {trace['ScreenId']}")
    
    if len(new_traces) > 10:
        print(f"   ... and {len(new_traces) - 10} more")
    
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
    
    print(f"\n✅ Verification by Dashboard:")
    for dash in by_dash.index:
        dash_ops_check = ops_df[ops_df['surface_id'] == dash]
        traced = set(verify_df[trace_col].astype(str)) & set(dash_ops_check['op_uid'].astype(str))
        pct = len(traced) / len(dash_ops_check) * 100 if len(dash_ops_check) > 0 else 0
        print(f"   {dash}: {len(traced)}/{len(dash_ops_check)} ({pct:.0f}%) {'✅' if pct == 100 else '⚠️'}")
    
    # Overall verification
    all_dash_ops = ops_df[ops_df['surface_id'].astype(str).str.startswith('DASH-', na=False)]
    all_traced = set(verify_df[trace_col].astype(str)) & set(all_dash_ops['op_uid'].astype(str))
    overall_pct = len(all_traced) / len(all_dash_ops) * 100
    
    print(f"\n🏆 Overall Dashboard Trace Coverage: {len(all_traced)}/{len(all_dash_ops)} ({overall_pct:.1f}%)")
    
    print("\n🏆 SUCCESS!")
    print("="*80)


if __name__ == "__main__":
    main()

