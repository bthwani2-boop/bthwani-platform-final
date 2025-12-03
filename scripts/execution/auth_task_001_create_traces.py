#!/usr/bin/env python3
"""
Auth Task 001: Create Traces for Auth Operations
================================================
Create 156 traces for auth operations (52% → 100%)
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_TRACEABILITY_backup_auth_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"


def infer_screen_from_auth_op(op_uid, path):
    """Infer screen from auth operation"""
    path_str = str(path) if pd.notna(path) else op_uid
    path_lower = path_str.lower()
    
    # Determine screen type
    if 'login' in path_lower or 'signin' in path_lower:
        return 'SCR-AUTH-LOGIN'
    elif 'register' in path_lower or 'signup' in path_lower:
        return 'SCR-AUTH-REGISTER'
    elif 'logout' in path_lower or 'signout' in path_lower:
        return 'SCR-AUTH-LOGOUT'
    elif 'password' in path_lower or 'reset' in path_lower or 'forgot' in path_lower:
        return 'SCR-AUTH-PASSWORD'
    elif 'verify' in path_lower or 'otp' in path_lower:
        return 'SCR-AUTH-VERIFY'
    elif 'profile' in path_lower or '/me' in path_lower:
        return 'SCR-AUTH-PROFILE'
    elif 'settings' in path_lower or 'preferences' in path_lower:
        return 'SCR-AUTH-SETTINGS'
    elif 'session' in path_lower or 'token' in path_lower or 'refresh' in path_lower:
        return 'SCR-AUTH-SESSION'
    else:
        return 'SCR-AUTH-GENERAL'


def main():
    """Create traces for auth operations"""
    print("="*80)
    print("AUTH TASK 001: Create Traces for Auth Operations")
    print("="*80)
    print("🔐 Creating traces for auth/profile/settings operations")
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    # Find auth operations
    auth_keywords = [
        'auth', 'login', 'logout', 'signin', 'signout', 'signup',
        'register', 'registration', 'session', 'token', 'refresh',
        'password', 'reset', 'forgot', 'verify', 'otp', 'sms',
        'profile', 'settings', 'preferences', 'notification',
        'account', 'user/me', '/me', 'whoami'
    ]
    
    pattern = '|'.join(auth_keywords)
    
    auth_ops = ops_df[
        ops_df['path_or_route'].astype(str).str.contains(pattern, na=False, case=False, regex=True) |
        ops_df['op_uid'].astype(str).str.contains(pattern, na=False, case=False, regex=True)
    ].copy()
    
    # Find existing traces
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    existing_traces = set(trace_df[trace_col].astype(str))
    
    # Missing traces
    auth_ops_missing = auth_ops[~auth_ops['op_uid'].isin(existing_traces)].copy()
    
    print(f"\n📊 Auth Operations: {len(auth_ops)}")
    print(f"📊 Auth Traced: {len(auth_ops) - len(auth_ops_missing)}")
    print(f"📊 Missing: {len(auth_ops_missing)}")
    
    if len(auth_ops_missing) == 0:
        print("✅ All auth operations have traces!")
        return
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    trace_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"💾 Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Create new traces
    print(f"\n🔧 Creating traces...")
    
    new_traces = []
    for idx, op in auth_ops_missing.iterrows():
        op_uid = op['op_uid']
        path = op['path_or_route'] if 'path_or_route' in op.index else ''
        surface = op['surface_id'] if 'surface_id' in op.index and pd.notna(op['surface_id']) else 'USER'
        service = op['service_code'] if 'service_code' in op.index else 'CONTROLPLANE'
        
        screen = infer_screen_from_auth_op(op_uid, path)
        
        trace_entry = {
            'OperationId': op_uid,
            'ScreenId': screen,
            'SurfaceId': surface,
            'service_code': service,
            'Scenario': 'Auth/Identity',
            'UserRole': 'USER',
            'IsActive': 'true',
            'Notes': 'Auto-generated trace for auth operation'
        }
        
        new_traces.append(trace_entry)
        
        if len(new_traces) <= 15:  # Show first 15
            print(f"   {op_uid} → {screen} @ {surface}")
    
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
    auth_traced = set(verify_df[trace_col].astype(str)) & set(auth_ops['op_uid'].astype(str))
    
    print(f"\n✅ Verification:")
    print(f"   Auth Traced: {len(auth_traced)}/{len(auth_ops)} ({len(auth_traced)/len(auth_ops)*100:.1f}%)")
    
    print("\n🏆 SUCCESS!")
    print("="*80)


if __name__ == "__main__":
    main()

