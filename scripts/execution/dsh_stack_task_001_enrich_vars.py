#!/usr/bin/env python3
"""
DSH Stack Task 001: Enrich Runtime Vars
=======================================
Fill 20 missing default_value in DSH runtime vars
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_RUNTIME_VARS_CATALOG_backup_dsh_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
TARGET_CODE = "DSH"


def determine_default_value(var_key, var_type):
    """Determine safe default value based on var type"""
    var_key_lower = var_key.lower()
    
    # Boolean flags
    if 'enable' in var_key_lower or 'active' in var_key_lower or 'enabled' in var_key_lower:
        return 'false'
    
    # Timeouts/delays (in seconds)
    if 'timeout' in var_key_lower or 'delay' in var_key_lower:
        return '30'
    
    # Limits/thresholds
    if 'limit' in var_key_lower or 'max' in var_key_lower:
        return '100'
    
    if 'min' in var_key_lower:
        return '0'
    
    # Percentages
    if 'percent' in var_key_lower or 'rate' in var_key_lower or 'pct' in var_key_lower:
        return '0.0'
    
    # URLs/endpoints
    if 'url' in var_key_lower or 'endpoint' in var_key_lower:
        return 'PLACEHOLDER_URL'
    
    # Default based on type
    if var_type:
        type_lower = str(var_type).lower()
        if 'bool' in type_lower:
            return 'false'
        elif 'int' in type_lower or 'number' in type_lower:
            return '0'
        elif 'string' in type_lower:
            return 'PLACEHOLDER'
    
    # Safe generic default
    return 'PLACEHOLDER_VALUE'


def main():
    """Enrich DSH vars"""
    print("="*80)
    print("DSH STACK TASK 001: Enrich Runtime Vars")
    print("="*80)
    
    # Load
    vars_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False)
    
    # Find DSH vars
    key_col = 'key' if 'key' in vars_df.columns else 'var_key'
    dsh_vars = vars_df[
        (vars_df[key_col].astype(str).str.contains('DSH', na=False, case=False)) |
        (vars_df['service'].astype(str).str.contains('DSH', na=False, case=False) if 'service' in vars_df.columns else False)
    ].copy()
    
    print(f"\n📊 DSH Vars: {len(dsh_vars)}")
    
    # Find vars without default_value
    dsh_vars_missing = dsh_vars[dsh_vars['default_value'].isna() | (dsh_vars['default_value'] == '')].copy()
    
    print(f"📊 Missing default_value: {len(dsh_vars_missing)}")
    
    if len(dsh_vars_missing) == 0:
        print("✅ All DSH vars have default_value!")
        return
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    vars_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"\n💾 Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Fill default values
    print(f"\n🔧 Filling default_value...")
    filled = 0
    
    for idx in dsh_vars_missing.index:
        var_key = vars_df.at[idx, key_col]
        var_type = vars_df.at[idx, 'type'] if 'type' in vars_df.columns else None
        
        default_val = determine_default_value(var_key, var_type)
        vars_df.at[idx, 'default_value'] = default_val
        filled += 1
        
        print(f"   {var_key}: {default_val}")
    
    # Save
    vars_df.to_csv(MASTER_VARS, index=False, encoding='utf-8-sig')
    print(f"\n✅ Filled {filled} default_value entries")
    
    # Verify
    verify_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False)
    dsh_verify = verify_df[
        (verify_df[key_col].astype(str).str.contains('DSH', na=False, case=False)) |
        (verify_df['service'].astype(str).str.contains('DSH', na=False, case=False) if 'service' in verify_df.columns else False)
    ]
    
    missing_after = len(dsh_verify[dsh_verify['default_value'].isna() | (dsh_verify['default_value'] == '')])
    
    print(f"\n✅ Verification:")
    print(f"   DSH vars: {len(dsh_verify)}")
    print(f"   Missing default_value: {missing_after}")
    print(f"   Coverage: {(len(dsh_verify) - missing_after)/len(dsh_verify)*100:.1f}%")
    
    print("\n🏆 SUCCESS!")
    print("="*80)


if __name__ == "__main__":
    main()

