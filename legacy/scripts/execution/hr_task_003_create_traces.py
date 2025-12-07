#!/usr/bin/env python3
"""
HR Task 003: Create Traces
==========================
Create trace entries for missing HR operations (39% → 100%)
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_TRACEABILITY_backup_hr_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
TARGET_CODE = "HR"


def infer_screen_and_surface(op_uid, path):
    """Infer screen and surface from operation"""
    path_lower = path.lower()
    
    # Determine surface
    if '/dash' in path_lower or path_lower.startswith('/admin'):
        surface = 'DASH-HR'
    else:
        surface = 'ADMIN'  # Most HR ops are admin
    
    # Determine screen based on path
    if '/attendance' in path_lower:
        screen = 'SCR-HR-ATTENDANCE'
    elif '/payroll' in path_lower:
        screen = 'SCR-HR-PAYROLL'
    elif '/leaves' in path_lower or '/leave' in path_lower:
        screen = 'SCR-HR-LEAVES'
    elif '/employee' in path_lower or '/staff' in path_lower:
        screen = 'SCR-HR-EMPLOYEES'
    elif '/performance' in path_lower or '/review' in path_lower:
        screen = 'SCR-HR-PERFORMANCE'
    elif '/job' in path_lower or '/application' in path_lower:
        screen = 'SCR-HR-JOBS'
    elif '/health' in path_lower:
        screen = 'SCR-HR-HEALTH'
    else:
        screen = 'SCR-HR-GENERAL'
    
    return screen, surface


def main():
    """Create traces for HR"""
    print("="*80)
    print("HR TASK 003: Create Traces")
    print("="*80)
    print("⚠️  Creating trace entries for HR operations")
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    
    # Find HR operations
    hr_ops = ops_df[ops_df['service_code'] == TARGET_CODE].copy()
    
    # Find traces
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    existing_traces = set(trace_df[trace_col].astype(str))
    
    # Missing traces
    hr_ops_missing_trace = hr_ops[~hr_ops['op_uid'].isin(existing_traces)].copy()
    
    print(f"\n📊 HR Operations: {len(hr_ops)}")
    print(f"📊 HR Traced: {len(hr_ops) - len(hr_ops_missing_trace)}")
    print(f"📊 Missing: {len(hr_ops_missing_trace)}")
    
    if len(hr_ops_missing_trace) == 0:
        print("✅ All HR operations have traces!")
        return
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    trace_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"💾 Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Create new traces
    print(f"\n🔧 Creating traces...")
    
    new_traces = []
    for idx, op in hr_ops_missing_trace.iterrows():
        op_uid = op['op_uid']
        path = op['path_or_route'] if 'path_or_route' in op.index else ''
        
        screen, surface = infer_screen_and_surface(op_uid, path)
        
        trace_entry = {
            'OperationId': op_uid,
            'ScreenId': screen,
            'SurfaceId': surface,
            'service_code': TARGET_CODE,
            'Scenario': 'HR Management',
            'UserRole': 'HR-ADMIN',
            'IsActive': 'true',
            'Notes': 'Auto-generated trace for HR operation'
        }
        
        new_traces.append(trace_entry)
        
        if len(new_traces) <= 10:  # Show first 10
            print(f"   {op_uid} → {screen} @ {surface}")
    
    if len(new_traces) > 10:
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
    hr_traced = set(verify_df[trace_col].astype(str)) & set(hr_ops['op_uid'].astype(str))
    
    print(f"\n✅ Verification:")
    print(f"   HR Traced: {len(hr_traced)}/{len(hr_ops)} ({len(hr_traced)/len(hr_ops)*100:.1f}%)")
    
    print("\n🏆 SUCCESS!")
    print("="*80)


if __name__ == "__main__":
    main()

