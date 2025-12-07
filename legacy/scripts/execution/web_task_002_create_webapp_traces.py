#!/usr/bin/env python3
"""
Web Task 002: Create WEBAPP Traces
==================================
Create 165 traces for WEBAPP operations
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_TRACEABILITY_backup_webapp_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"


def infer_webapp_screen(op_uid, path, service):
    """Infer screen from webapp operation"""
    path_str = str(path) if pd.notna(path) else op_uid
    path_lower = path_str.lower()
    
    # Service-specific screens
    if service == 'DSH' or 'order' in path_lower or 'delivery' in path_lower:
        if 'list' in path_lower or 'search' in path_lower:
            return 'SCR-WEBAPP-DSH-ORDERS'
        elif 'detail' in path_lower or '/{id}' in path_lower:
            return 'SCR-WEBAPP-DSH-ORDER-DETAIL'
        else:
            return 'SCR-WEBAPP-DSH-HOME'
    
    elif service == 'KNZ' or 'listing' in path_lower or 'marketplace' in path_lower:
        if 'list' in path_lower or 'search' in path_lower:
            return 'SCR-WEBAPP-KNZ-LISTINGS'
        elif 'detail' in path_lower:
            return 'SCR-WEBAPP-KNZ-DETAIL'
        else:
            return 'SCR-WEBAPP-KNZ-HOME'
    
    elif service == 'AMN' or 'ride' in path_lower or 'trip' in path_lower:
        return 'SCR-WEBAPP-AMN-RIDES'
    
    elif service == 'WLT' or 'wallet' in path_lower or 'payment' in path_lower:
        return 'SCR-WEBAPP-WALLET'
    
    elif 'auth' in path_lower or 'login' in path_lower or 'register' in path_lower:
        return 'SCR-WEBAPP-AUTH'
    
    elif 'profile' in path_lower or '/me' in path_lower:
        return 'SCR-WEBAPP-PROFILE'
    
    elif 'settings' in path_lower:
        return 'SCR-WEBAPP-SETTINGS'
    
    else:
        return 'SCR-WEBAPP-GENERAL'


def main():
    print("="*80)
    print("WEB TASK 002: Create WEBAPP Traces")
    print("="*80)
    print("🌐 Creating traces for WEBAPP operations\n")
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    # Find WEBAPP operations
    webapp_ops = ops_df[ops_df['surface_id'] == 'WEBAPP'].copy()
    
    # Find existing traces
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    existing_traces = set(trace_df[trace_col].astype(str))
    
    # Missing traces
    webapp_missing = webapp_ops[~webapp_ops['op_uid'].isin(existing_traces)].copy()
    
    print(f"📊 WEBAPP Operations: {len(webapp_ops)}")
    print(f"📊 Missing Traces: {len(webapp_missing)}")
    
    if len(webapp_missing) == 0:
        print("✅ All WEBAPP operations have traces!")
        return
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    trace_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"💾 Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Create traces
    print(f"\n🔧 Creating {len(webapp_missing)} traces...")
    
    new_traces = []
    for idx, op in webapp_missing.iterrows():
        op_uid = op['op_uid']
        path = op['path_or_route'] if 'path_or_route' in op.index else ''
        service = op['service_code'] if 'service_code' in op.index else 'WEBAPP'
        
        screen = infer_webapp_screen(op_uid, path, service)
        
        trace_entry = {
            'OperationId': op_uid,
            'ScreenId': screen,
            'SurfaceId': 'WEBAPP',
            'service_code': service,
            'Scenario': 'Web Application',
            'UserRole': 'USER',
            'IsActive': 'true',
            'Notes': 'Webapp user flow operation'
        }
        
        new_traces.append(trace_entry)
    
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
    
    # Append and save
    updated_trace = pd.concat([trace_df, new_df], ignore_index=True)
    updated_trace.to_csv(MASTER_TRACE, index=False, encoding='utf-8-sig')
    
    print(f"\n✅ Saved!")
    
    # Verify
    verify_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    webapp_traced = set(verify_df[trace_col].astype(str)) & set(webapp_ops['op_uid'].astype(str))
    
    print(f"\n✅ Verification:")
    print(f"   WEBAPP Traced: {len(webapp_traced)}/{len(webapp_ops)} ({len(webapp_traced)/len(webapp_ops)*100:.1f}%)")
    
    print("\n🏆 SUCCESS!")
    print("="*80)


if __name__ == "__main__":
    main()

