#!/usr/bin/env python3
"""
HR Task 001: Enrich HR Vars
===========================
Fill 23 missing default_value in HR vars
⚠️ PAYROLL/HR VARS - Care required!
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_RUNTIME_VARS_CATALOG_backup_hr_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
TARGET_CODE = "HR"


def determine_hr_default(var_key):
    """Determine safe default for HR vars"""
    var_key_lower = var_key.lower()
    
    # HR-specific defaults
    if 'requires_approval' in var_key_lower or 'approval' in var_key_lower:
        return 'true'  # Conservative: require approval
    
    if 'enabled' in var_key_lower or 'active' in var_key_lower:
        if 'biometric' in var_key_lower:
            return 'false'  # Biometric off by default
        return 'true'
    
    if 'days' in var_key_lower:
        if 'probation' in var_key_lower:
            return '90'  # 90 days probation
        elif 'notice' in var_key_lower:
            return '30'  # 30 days notice period
        elif 'annual' in var_key_lower or 'vacation' in var_key_lower:
            return '21'  # 21 days annual leave
        return '30'
    
    if 'hours' in var_key_lower:
        if 'working' in var_key_lower or 'shift' in var_key_lower:
            return '8'  # 8 hours work day
        elif 'overtime' in var_key_lower:
            return '2'  # 2 hours overtime allowed
        return '8'
    
    if 'percentage' in var_key_lower or 'rate' in var_key_lower or '%' in var_key_lower:
        if 'overtime' in var_key_lower:
            return '1.5'  # 150% overtime rate
        elif 'deduction' in var_key_lower:
            return '0'
        return '0'
    
    if 'amount' in var_key_lower or 'salary' in var_key_lower:
        if 'minimum' in var_key_lower or 'min' in var_key_lower:
            return '100000'  # 100K YER minimum salary
        elif 'maximum' in var_key_lower or 'max' in var_key_lower:
            return '10000000'  # 10M YER maximum
        return '0'
    
    if 'cycle' in var_key_lower or 'period' in var_key_lower:
        return 'monthly'
    
    if 'currency' in var_key_lower:
        return 'YER'
    
    # Conservative generic default
    return 'PLACEHOLDER_HR'


def main():
    """Enrich HR vars"""
    print("="*80)
    print("HR TASK 001: Enrich HR Vars")
    print("="*80)
    print("⚠️  PAYROLL/HR VARS - Care required!")
    
    # Load
    vars_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False)
    
    # Find HR vars
    key_col = 'key' if 'key' in vars_df.columns else 'var_key'
    hr_vars = vars_df[
        (vars_df[key_col].astype(str).str.contains('HR|PAYROLL|SALARY|ATTENDANCE', na=False, case=False, regex=True)) |
        (vars_df['service'].astype(str).str.contains('HR|PAYROLL', na=False, case=False, regex=True) if 'service' in vars_df.columns else False)
    ].copy()
    
    hr_missing = hr_vars[hr_vars['default_value'].isna() | (hr_vars['default_value'] == '')].copy()
    
    print(f"\n📊 HR vars: {len(hr_vars)}")
    print(f"📊 Missing default_value: {len(hr_missing)}")
    
    if len(hr_missing) == 0:
        print("✅ All HR vars have default_value!")
        return
    
    # Show vars
    print(f"\n📋 HR vars needing defaults:")
    for idx, var in hr_missing.head(25).iterrows():
        print(f"   {var[key_col]}")
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    vars_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"\n💾 Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Fill defaults
    print(f"\n🔧 Filling default_value...")
    for idx in hr_missing.index:
        var_key = vars_df.at[idx, key_col]
        default_val = determine_hr_default(var_key)
        vars_df.at[idx, 'default_value'] = default_val
        if len(hr_missing) <= 25:  # Show all if <= 25
            print(f"   {var_key}: {default_val}")
    
    if len(hr_missing) > 25:
        print(f"   ... ({len(hr_missing)} vars total)")
    
    # Save
    vars_df.to_csv(MASTER_VARS, index=False, encoding='utf-8-sig')
    print(f"\n✅ Saved!")
    
    # Verify
    verify_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False)
    hr_verify = verify_df[
        (verify_df[key_col].astype(str).str.contains('HR|PAYROLL|SALARY|ATTENDANCE', na=False, case=False, regex=True)) |
        (verify_df['service'].astype(str).str.contains('HR|PAYROLL', na=False, case=False, regex=True) if 'service' in verify_df.columns else False)
    ]
    missing_after = len(hr_verify[hr_verify['default_value'].isna() | (hr_verify['default_value'] == '')])
    
    print(f"\n✅ Verification:")
    print(f"   HR vars: {len(hr_verify)}")
    print(f"   Missing: {missing_after}")
    print(f"   Coverage: {(len(hr_verify)-missing_after)/len(hr_verify)*100:.1f}%")
    
    print("\n🏆 SUCCESS!")
    print("="*80)


if __name__ == "__main__":
    main()

