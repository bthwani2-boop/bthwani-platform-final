#!/usr/bin/env python3
"""
Trace Task 001: Fix APP-PARTNER Traces
======================================
Create 74 traces for APP-PARTNER operations
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_TRACEABILITY_backup_app_partner_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"


def infer_partner_screen(op_uid, path, service):
    """Infer partner app screen"""
    path_str = str(path) if pd.notna(path) else op_uid
    path_lower = path_str.lower()
    
    # Partner screens
    if 'order' in path_lower:
        if 'list' in path_lower or 'orders' in path_lower:
            return 'SCR-PARTNER-ORDERS'
        else:
            return 'SCR-PARTNER-ORDER-DETAIL'
    elif 'booking' in path_lower:
        if 'list' in path_lower or 'bookings' in path_lower:
            return 'SCR-PARTNER-BOOKINGS'
        else:
            return 'SCR-PARTNER-BOOKING-DETAIL'
    elif 'product' in path_lower or 'inventory' in path_lower or 'menu' in path_lower:
        return 'SCR-PARTNER-INVENTORY'
    elif 'finance' in path_lower or 'settlement' in path_lower or 'wallet' in path_lower:
        return 'SCR-PARTNER-FINANCE'
    elif 'analytics' in path_lower or 'stats' in path_lower:
        return 'SCR-PARTNER-ANALYTICS'
    elif 'profile' in path_lower or '/me' in path_lower:
        return 'SCR-PARTNER-PROFILE'
    elif 'settings' in path_lower or 'preference' in path_lower:
        return 'SCR-PARTNER-SETTINGS'
    elif 'store' in path_lower or 'branch' in path_lower:
        return 'SCR-PARTNER-STORE'
    elif 'kyc' in path_lower or 'document' in path_lower or 'verify' in path_lower:
        return 'SCR-PARTNER-VERIFICATION'
    else:
        return 'SCR-PARTNER-HOME'


def main():
    print("="*80)
    print("TRACE TASK 001: Fix APP-PARTNER Traces")
    print("="*80)
    print("📱 Creating 74 traces for APP-PARTNER\n")
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    # Find APP-PARTNER operations
    partner_ops = ops_df[ops_df['surface_id'] == 'APP-PARTNER'].copy()
    
    # Find existing traces
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    existing_traces = set(trace_df[trace_col].astype(str))
    
    # Missing traces
    partner_missing = partner_ops[~partner_ops['op_uid'].isin(existing_traces)].copy()
    
    print(f"📊 APP-PARTNER Operations: {len(partner_ops)}")
    print(f"📊 Missing Traces: {len(partner_missing)}")
    
    if len(partner_missing) == 0:
        print("✅ All APP-PARTNER operations have traces!")
        return
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    trace_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"💾 Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Create traces
    print(f"\n🔧 Creating {len(partner_missing)} traces...")
    
    new_traces = []
    for idx, op in partner_missing.iterrows():
        op_uid = op['op_uid']
        path = op['path_or_route'] if 'path_or_route' in op.index else ''
        service = op['service_code'] if 'service_code' in op.index else 'CONTROLPLANE'
        
        screen = infer_partner_screen(op_uid, path, service)
        
        trace_entry = {
            'OperationId': op_uid,
            'ScreenId': screen,
            'SurfaceId': 'APP-PARTNER',
            'service_code': service,
            'Scenario': 'Partner App',
            'UserRole': 'PARTNER',
            'IsActive': 'true',
            'Notes': 'Partner mobile app operation'
        }
        
        new_traces.append(trace_entry)
        
        if len(new_traces) <= 15:
            print(f"   {op_uid[:65]}... → {screen}")
    
    if len(new_traces) > 15:
        print(f"   ... and {len(new_traces) - 15} more")
    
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
    partner_traced = set(verify_df[trace_col].astype(str)) & set(partner_ops['op_uid'].astype(str))
    
    print(f"\n✅ Verification:")
    print(f"   APP-PARTNER Traced: {len(partner_traced)}/{len(partner_ops)} ({len(partner_traced)/len(partner_ops)*100:.1f}%)")
    
    print("\n🏆 SUCCESS!")
    print("="*80)


if __name__ == "__main__":
    main()

