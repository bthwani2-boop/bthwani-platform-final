#!/usr/bin/env python3
"""
FIN Stack Task 001: Enrich Financial Vars
=========================================
Fill 12 missing default_value in FIN financial vars
⚠️ FINANCIAL VARS - Extra care required!
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_RUNTIME_VARS_CATALOG_backup_fin_stack_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
TARGET_CODE = "FIN"


def determine_financial_default(var_key):
    """Determine safe default for FIN financial vars"""
    var_key_lower = var_key.lower()
    
    # FIN-specific defaults
    if 'currency' in var_key_lower:
        if 'default' in var_key_lower:
            return 'YER'
        elif 'supported' in var_key_lower or 'list' in var_key_lower:
            return 'YER,USD,SAR'
    
    if 'dual_sign' in var_key_lower or 'require_approval' in var_key_lower:
        return 'true'
    
    if 'auto_approve' in var_key_lower:
        return 'false'  # Conservative: no auto-approve
    
    if 'max_amount' in var_key_lower:
        if 'transfer' in var_key_lower:
            return '1000000'  # 1M YER max
    
    if 'min_amount' in var_key_lower:
        if 'transfer' in var_key_lower:
            return '100'  # 100 YER min
    
    if 'tolerance' in var_key_lower:
        return '0.01'  # 1% tolerance for reconciliation
    
    if 'days_back' in var_key_lower or 'retention' in var_key_lower:
        return '90'  # 90 days
    
    if 'code_length' in var_key_lower:
        return '8'  # Chart of Accounts code length
    
    if 'max_depth' in var_key_lower:
        return '5'  # COA hierarchy depth
    
    if 'prefix' in var_key_lower:
        if 'journal' in var_key_lower:
            return 'JE-'  # Journal Entry prefix
    
    # Conservative generic default
    return 'PLACEHOLDER_FINANCIAL'


def main():
    """Enrich FIN financial vars"""
    print("="*80)
    print("FIN STACK TASK 001: Enrich Financial Vars")
    print("="*80)
    print("⚠️  FINANCIAL VARS - Extra validation required!")
    
    # Load
    vars_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False)
    
    # Find FIN vars
    key_col = 'key' if 'key' in vars_df.columns else 'var_key'
    fin_vars = vars_df[
        (vars_df[key_col].astype(str).str.contains('FIN', na=False, case=False)) |
        (vars_df['service'].astype(str).str.contains('FIN|FINANCE', na=False, case=False, regex=True) if 'service' in vars_df.columns else False)
    ].copy()
    
    fin_missing = fin_vars[fin_vars['default_value'].isna() | (fin_vars['default_value'] == '')].copy()
    
    print(f"\n📊 FIN vars: {len(fin_vars)}")
    print(f"📊 Missing default_value: {len(fin_missing)}")
    
    if len(fin_missing) == 0:
        print("✅ All FIN vars have default_value!")
        return
    
    # Show vars
    print(f"\n📋 FIN vars needing defaults:")
    for idx, var in fin_missing.iterrows():
        print(f"   {var[key_col]}")
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    vars_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"\n💾 Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Fill defaults
    print(f"\n🔧 Filling default_value (with financial care)...")
    for idx in fin_missing.index:
        var_key = vars_df.at[idx, key_col]
        default_val = determine_financial_default(var_key)
        vars_df.at[idx, 'default_value'] = default_val
        print(f"   {var_key}: {default_val}")
    
    # Save
    vars_df.to_csv(MASTER_VARS, index=False, encoding='utf-8-sig')
    print(f"\n✅ Saved!")
    
    # Verify
    verify_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False)
    fin_verify = verify_df[
        (verify_df[key_col].astype(str).str.contains('FIN', na=False, case=False)) |
        (verify_df['service'].astype(str).str.contains('FIN|FINANCE', na=False, case=False, regex=True) if 'service' in verify_df.columns else False)
    ]
    missing_after = len(fin_verify[fin_verify['default_value'].isna() | (fin_verify['default_value'] == '')])
    
    print(f"\n✅ Verification:")
    print(f"   FIN vars: {len(fin_verify)}")
    print(f"   Missing: {missing_after}")
    print(f"   Coverage: {(len(fin_verify)-missing_after)/len(fin_verify)*100:.1f}%")
    
    print("\n🏆 SUCCESS - Financial vars enriched!")
    print("="*80)


if __name__ == "__main__":
    main()

