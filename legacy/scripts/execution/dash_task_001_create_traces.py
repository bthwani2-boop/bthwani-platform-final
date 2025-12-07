#!/usr/bin/env python3
"""
Dashboard Task 001: Create Traces
=================================
Create traces for all dashboard operations
Target: ~275 missing traces
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_TRACEABILITY_backup_dash_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"


def infer_screen_from_dashboard_op(op_uid, path, service_code):
    """Infer screen from dashboard operation"""
    path_str = str(path) if pd.notna(path) else op_uid
    path_lower = path_str.lower()
    
    # Determine screen based on operation type
    if 'stats' in path_lower or 'summary' in path_lower or 'overview' in path_lower:
        return f'SCR-DASH-{service_code}-OVERVIEW'
    elif 'report' in path_lower or 'export' in path_lower:
        return f'SCR-DASH-{service_code}-REPORTS'
    elif 'metrics' in path_lower or 'kpi' in path_lower:
        return f'SCR-DASH-{service_code}-METRICS'
    elif 'list' in path_lower or 'search' in path_lower:
        return f'SCR-DASH-{service_code}-LIST'
    elif 'detail' in path_lower or '/{id}' in path_lower or '/:id' in path_lower:
        return f'SCR-DASH-{service_code}-DETAIL'
    else:
        return f'SCR-DASH-{service_code}-GENERAL'


def main():
    """Create traces for dashboard operations"""
    print("="*80)
    print("DASHBOARD TASK 001: Create Traces")
    print("="*80)
    print("📊 Creating traces for all dashboard operations")
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    # Find all dashboard operations
    dash_ops = ops_df[ops_df['surface_id'].astype(str).str.startswith('DASH-', na=False)].copy()
    
    # Find existing traces
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    existing_traces = set(trace_df[trace_col].astype(str))
    
    # Missing traces
    dash_ops_missing = dash_ops[~dash_ops['op_uid'].isin(existing_traces)].copy()
    
    print(f"\n📊 Dashboard Operations: {len(dash_ops)}")
    print(f"📊 Dashboard Traced: {len(dash_ops) - len(dash_ops_missing)}")
    print(f"📊 Missing: {len(dash_ops_missing)}")
    
    if len(dash_ops_missing) == 0:
        print("✅ All dashboard operations have traces!")
        return
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    trace_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"💾 Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Create new traces
    print(f"\n🔧 Creating traces...")
    
    new_traces = []
    for idx, op in dash_ops_missing.iterrows():
        op_uid = op['op_uid']
        path = op['path_or_route'] if 'path_or_route' in op.index else ''
        surface = op['surface_id'] if 'surface_id' in op.index and pd.notna(op['surface_id']) else 'DASH-ADMIN'
        service = op['service_code'] if 'service_code' in op.index else 'CONTROLPLANE'
        
        screen = infer_screen_from_dashboard_op(op_uid, path, service)
        
        trace_entry = {
            'OperationId': op_uid,
            'ScreenId': screen,
            'SurfaceId': surface,
            'service_code': service,
            'Scenario': 'Dashboard Management',
            'UserRole': 'ADMIN',
            'IsActive': 'true',
            'Notes': 'Auto-generated trace for dashboard operation'
        }
        
        new_traces.append(trace_entry)
        
        if len(new_traces) <= 15:  # Show first 15
            print(f"   {op_uid[:60]}... → {screen} @ {surface}")
    
    if len(new_traces) > 15:
        print(f"   ... ({len(new_traces)} total)")
    
    # Create dataframe
    new_df = pd.DataFrame(new_traces)
    
    # Align columns
    for col in trace_df.columns:
        if col not in new_df.columns:
            new_df[col] = ''
    
    # Ensure same column order
    new_df = new_df[trace_df.columns]
    
    # Append
    updated_trace = pd.concat([trace_df, new_df], ignore_index=True)
    
    # Save
    updated_trace.to_csv(MASTER_TRACE, index=False, encoding='utf-8-sig')
    print(f"\n✅ Saved!")
    
    # Verify
    verify_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    dash_traced = set(verify_df[trace_col].astype(str)) & set(dash_ops['op_uid'].astype(str))
    
    print(f"\n✅ Verification:")
    print(f"   Dashboard Traced: {len(dash_traced)}/{len(dash_ops)} ({len(dash_traced)/len(dash_ops)*100:.1f}%)")
    
    print("\n🏆 SUCCESS!")
    print("="*80)


if __name__ == "__main__":
    main()

