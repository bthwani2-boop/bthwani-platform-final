#!/usr/bin/env python3
"""
Auth Task 002: Enrich Auth Vars
===============================
Fill 17 missing auth var defaults
⚠️ SECURITY CRITICAL - Extra care required!
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_RUNTIME_VARS_CATALOG_backup_auth_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"


def determine_auth_default(var_key):
    """Determine safe default for auth vars"""
    var_key_lower = var_key.lower()
    
    # SECURITY CRITICAL - Conservative defaults
    
    # Secrets - NEVER set real values!
    if 'secret' in var_key_lower or 'key' in var_key_lower:
        if 'jwt' in var_key_lower:
            return 'PLACEHOLDER_JWT_SECRET_CHANGEME'
        elif 'password' in var_key_lower:
            return 'PLACEHOLDER_PASSWORD_SECRET'
        else:
            return 'PLACEHOLDER_SECRET_CHANGEME'
    
    # JWT/Token expiry
    if 'jwt' in var_key_lower and 'expiry' in var_key_lower:
        return '3600'  # 1 hour
    
    if 'token' in var_key_lower and ('expiry' in var_key_lower or 'ttl' in var_key_lower):
        if 'refresh' in var_key_lower:
            return '604800'  # 7 days
        else:
            return '3600'  # 1 hour
    
    # Session timeouts
    if 'session' in var_key_lower and 'timeout' in var_key_lower:
        return '1800'  # 30 minutes
    
    # Password rules
    if 'password' in var_key_lower and 'min' in var_key_lower:
        return '8'  # Min 8 characters
    
    # Login attempts
    if 'login' in var_key_lower and 'attempt' in var_key_lower:
        return '5'  # Max 5 attempts
    
    # Refresh intervals
    if 'refresh' in var_key_lower and ('interval' in var_key_lower or 'seconds' in var_key_lower):
        return '300'  # 5 minutes
    
    # Overview/dashboard refresh
    if 'overview' in var_key_lower and 'refresh' in var_key_lower:
        return '60'  # 1 minute
    
    # Conservative generic
    return 'PLACEHOLDER_AUTH_SECURITY'


def main():
    """Enrich auth vars"""
    print("="*80)
    print("AUTH TASK 002: Enrich Auth Vars")
    print("="*80)
    print("⚠️  SECURITY CRITICAL - Extra care required!")
    
    # Load
    vars_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False)
    
    # Find auth vars
    auth_var_keywords = [
        'AUTH', 'LOGIN', 'SESSION', 'TOKEN', 'PASSWORD',
        'JWT', 'REFRESH', 'OTP', 'VERIFY', 'REGISTRATION'
    ]
    
    pattern = '|'.join(auth_var_keywords)
    
    key_col = 'key' if 'key' in vars_df.columns else 'var_key'
    auth_vars = vars_df[
        vars_df[key_col].astype(str).str.contains(pattern, na=False, case=False, regex=True)
    ].copy()
    
    auth_missing = auth_vars[auth_vars['default_value'].isna() | (auth_vars['default_value'] == '')].copy()
    
    print(f"\n📊 Auth vars: {len(auth_vars)}")
    print(f"📊 Missing default_value: {len(auth_missing)}")
    
    if len(auth_missing) == 0:
        print("✅ All auth vars have default_value!")
        return
    
    # Show vars
    print(f"\n📋 Auth vars needing defaults:")
    for idx, var in auth_missing.iterrows():
        print(f"   {var[key_col]}")
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    vars_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"\n💾 Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Fill defaults
    print(f"\n🔧 Filling default_value (SECURITY CRITICAL)...")
    for idx in auth_missing.index:
        var_key = vars_df.at[idx, key_col]
        default_val = determine_auth_default(var_key)
        vars_df.at[idx, 'default_value'] = default_val
        print(f"   {var_key}: {default_val}")
    
    # Save
    vars_df.to_csv(MASTER_VARS, index=False, encoding='utf-8-sig')
    print(f"\n✅ Saved!")
    
    # Verify
    verify_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False)
    auth_verify = verify_df[
        verify_df[key_col].astype(str).str.contains(pattern, na=False, case=False, regex=True)
    ]
    missing_after = len(auth_verify[auth_verify['default_value'].isna() | (auth_verify['default_value'] == '')])
    
    print(f"\n✅ Verification:")
    print(f"   Auth vars: {len(auth_verify)}")
    print(f"   Missing: {missing_after}")
    print(f"   Coverage: {(len(auth_verify)-missing_after)/len(auth_verify)*100:.1f}%")
    
    print("\n🏆 SUCCESS - Auth vars enriched!")
    print("="*80)


if __name__ == "__main__":
    main()

