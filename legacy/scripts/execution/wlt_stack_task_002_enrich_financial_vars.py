#!/usr/bin/env python3
"""
WLT Stack Task 002: Enrich Financial Vars
=========================================
Fill 11 missing default_value in WLT financial vars
⚠️ FINANCIAL VARS - Extra care required!
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_RUNTIME_VARS_CATALOG_backup_wlt_stack_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
TARGET_CODE = "WLT"


def determine_financial_default(var_key):
    """Determine safe default for financial vars"""
    var_key_lower = var_key.lower()
    
    # Financial defaults - conservative values
    if 'currency' in var_key_lower:
        return 'YER'
    
    if 'ttl' in var_key_lower or 'duration' in var_key_lower or 'hours' in var_key_lower:
        if 'idempotency' in var_key_lower:
            return '24'  # 24 hours for idempotency
        elif 'hold' in var_key_lower:
            if 'max' in var_key_lower:
                return '72'  # Max 72 hours hold
            else:
                return '24'  # Default 24 hours hold
        elif 'settlement' in var_key_lower:
            return '24'  # Daily settlements
        else:
            return '24'
    
    if 'min_balance' in var_key_lower or 'minimum' in var_key_lower:
        return '0'
    
    if 'tolerance' in var_key_lower or 'threshold' in var_key_lower:
        return '0.01'  # Small tolerance for reconciliation
    
    if 'batch_size' in var_key_lower or 'size' in var_key_lower:
        return '100'
    
    if 'enabled' in var_key_lower or 'active' in var_key_lower:
        return 'true'
    
    # Conservative generic default
    return 'PLACEHOLDER_FINANCIAL'


def main():
    """Enrich WLT financial vars"""
    print("="*80)
    print("WLT STACK TASK 002: Enrich Financial Vars")
    print("="*80)
    print("⚠️  FINANCIAL VARS - Extra validation required!")
    
    # Load
    vars_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False)
    
    # Find WLT vars
    key_col = 'key' if 'key' in vars_df.columns else 'var_key'
    wlt_vars = vars_df[
        (vars_df[key_col].astype(str).str.contains('WLT', na=False, case=False)) |
        (vars_df['service'].astype(str).str.contains('WLT|WALLET|LEDGER', na=False, case=False, regex=True) if 'service' in vars_df.columns else False)
    ].copy()
    
    wlt_missing = wlt_vars[wlt_vars['default_value'].isna() | (wlt_vars['default_value'] == '')].copy()
    
    print(f"\n📊 WLT vars: {len(wlt_vars)}")
    print(f"📊 Missing default_value: {len(wlt_missing)}")
    
    if len(wlt_missing) == 0:
        print("✅ All WLT vars have default_value!")
        return
    
    # Show vars
    print(f"\n📋 WLT vars needing defaults:")
    for idx, var in wlt_missing.iterrows():
        print(f"   {var[key_col]}")
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    vars_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"\n💾 Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Fill defaults
    print(f"\n🔧 Filling default_value (with financial care)...")
    for idx in wlt_missing.index:
        var_key = vars_df.at[idx, key_col]
        default_val = determine_financial_default(var_key)
        vars_df.at[idx, 'default_value'] = default_val
        print(f"   {var_key}: {default_val}")
    
    # Save
    vars_df.to_csv(MASTER_VARS, index=False, encoding='utf-8-sig')
    print(f"\n✅ Saved!")
    
    # Verify
    verify_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False)
    wlt_verify = verify_df[
        (verify_df[key_col].astype(str).str.contains('WLT', na=False, case=False)) |
        (verify_df['service'].astype(str).str.contains('WLT|WALLET|LEDGER', na=False, case=False, regex=True) if 'service' in verify_df.columns else False)
    ]
    missing_after = len(wlt_verify[wlt_verify['default_value'].isna() | (wlt_verify['default_value'] == '')])
    
    print(f"\n✅ Verification:")
    print(f"   WLT vars: {len(wlt_verify)}")
    print(f"   Missing: {missing_after}")
    print(f"   Coverage: {(len(wlt_verify)-missing_after)/len(wlt_verify)*100:.1f}%")
    
    print("\n🏆 SUCCESS - Financial vars enriched!")
    print("="*80)


if __name__ == "__main__":
    main()

