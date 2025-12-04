#!/usr/bin/env python3
"""
Trace Task 002: Fix APP-USER Traces
===================================
Create 16 traces for APP-USER operations
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_TRACEABILITY_backup_app_user_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"


def infer_user_screen(op_uid, path, service):
    """Infer user app screen"""
    path_str = str(path) if pd.notna(path) else op_uid
    path_lower = path_str.lower()
    
    # User screens based on service
    if service == 'DSH' or 'order' in path_lower or 'delivery' in path_lower:
        if 'list' in path_lower:
            return 'SCR-USER-ORDERS'
        else:
            return 'SCR-USER-ORDER-DETAIL'
    elif service == 'KNZ' or 'listing' in path_lower or 'marketplace' in path_lower:
        return 'SCR-USER-KNZ-LISTINGS'
    elif service == 'AMN' or 'ride' in path_lower or 'trip' in path_lower:
        return 'SCR-USER-AMN-RIDES'
    elif service == 'WLT' or 'wallet' in path_lower or 'payment' in path_lower:
        return 'SCR-USER-WALLET'
    elif 'profile' in path_lower or '/me' in path_lower:
        return 'SCR-USER-PROFILE'
    elif 'settings' in path_lower:
        return 'SCR-USER-SETTINGS'
    elif 'notification' in path_lower:
        return 'SCR-USER-NOTIFICATIONS'
    else:
        return 'SCR-USER-HOME'


def main():
    print("="*80)
    print("TRACE TASK 002: Fix APP-USER Traces")
    print("="*80)
    print("📱 Creating 16 traces for APP-USER\n")
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    # Find APP-USER operations
    user_ops = ops_df[ops_df['surface_id'] == 'APP-USER'].copy()
    
    # Find existing traces
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    existing_traces = set(trace_df[trace_col].astype(str))
    
    # Missing traces
    user_missing = user_ops[~user_ops['op_uid'].isin(existing_traces)].copy()
    
    print(f"📊 APP-USER Operations: {len(user_ops)}")
    print(f"📊 Missing Traces: {len(user_missing)}")
    
    if len(user_missing) == 0:
        print("✅ All APP-USER operations have traces!")
        return
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    trace_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"💾 Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Create traces
    print(f"\n🔧 Creating {len(user_missing)} traces...")
    
    new_traces = []
    for idx, op in user_missing.iterrows():
        op_uid = op['op_uid']
        path = op['path_or_route'] if 'path_or_route' in op.index else ''
        service = op['service_code'] if 'service_code' in op.index else 'CONTROLPLANE'
        
        screen = infer_user_screen(op_uid, path, service)
        
        trace_entry = {
            'OperationId': op_uid,
            'ScreenId': screen,
            'SurfaceId': 'APP-USER',
            'service_code': service,
            'Scenario': 'User App',
            'UserRole': 'USER',
            'IsActive': 'true',
            'Notes': 'User mobile app operation'
        }
        
        new_traces.append(trace_entry)
        print(f"   {op_uid[:65]}... → {screen}")
    
    # Create dataframe
    new_df = pd.DataFrame(new_traces)
    
    # Align columns
    for col in trace_df.columns:
        if col not in new_df.columns:
            new_df[col] = ''
    
    new_df = new_df[trace_df.columns]
    
    # Append and save
    updated_trace = pd.concat([trace_df, new_df], ignore_index=True)
    updated_trace.to_csv(MASTER_TRACE, index=False, encoding='utf-8-sig')
    
    print(f"\n✅ Saved!")
    
    # Verify
    verify_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    user_traced = set(verify_df[trace_col].astype(str)) & set(user_ops['op_uid'].astype(str))
    
    print(f"\n✅ Verification:")
    print(f"   APP-USER Traced: {len(user_traced)}/{len(user_ops)} ({len(user_traced)/len(user_ops)*100:.1f}%)")
    
    print("\n🏆 SUCCESS!")
    print("="*80)


if __name__ == "__main__":
    main()

