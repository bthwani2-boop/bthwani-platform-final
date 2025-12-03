#!/usr/bin/env python3
"""
Dashboard Task 002: Enrich Dashboard Vars
=========================================
Fill 10 missing dashboard var defaults
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_RUNTIME_VARS_CATALOG_backup_dash_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"


def determine_dashboard_default(var_key):
    """Determine safe default for dashboard vars"""
    var_key_lower = var_key.lower()
    
    # Dashboard-specific defaults
    if 'refresh' in var_key_lower or 'interval' in var_key_lower:
        if 'seconds' in var_key_lower or '_sec' in var_key_lower:
            return '60'  # 60 seconds = 1 minute
        elif 'minutes' in var_key_lower or '_min' in var_key_lower:
            return '5'  # 5 minutes
        else:
            return '60'  # Default to 60 seconds
    
    if 'threshold' in var_key_lower:
        return '80'  # 80% threshold for alerts
    
    if 'max' in var_key_lower or 'limit' in var_key_lower:
        if 'items' in var_key_lower or 'rows' in var_key_lower:
            return '100'  # 100 items per page
        else:
            return '1000'
    
    if 'enabled' in var_key_lower or 'active' in var_key_lower:
        return 'true'
    
    # Conservative generic
    return 'PLACEHOLDER_DASHBOARD'


def main():
    """Enrich dashboard vars"""
    print("="*80)
    print("DASHBOARD TASK 002: Enrich Dashboard Vars")
    print("="*80)
    
    # Load
    vars_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False)
    
    # Find dashboard vars
    dash_var_keywords = [
        'DASH', 'DASHBOARD', 'WIDGET', 'KPI', 'CHART',
        'REFRESH', 'INTERVAL', 'THRESHOLD', 'FILTER',
        'OVERVIEW', 'CONSOLE', 'MONITORING', 'METRICS'
    ]
    
    pattern = '|'.join(dash_var_keywords)
    
    key_col = 'key' if 'key' in vars_df.columns else 'var_key'
    dash_vars = vars_df[
        vars_df[key_col].astype(str).str.contains(pattern, na=False, case=False, regex=True)
    ].copy()
    
    dash_missing = dash_vars[dash_vars['default_value'].isna() | (dash_vars['default_value'] == '')].copy()
    
    print(f"\n📊 Dashboard vars: {len(dash_vars)}")
    print(f"📊 Missing default_value: {len(dash_missing)}")
    
    if len(dash_missing) == 0:
        print("✅ All dashboard vars have default_value!")
        return
    
    # Show vars
    print(f"\n📋 Dashboard vars needing defaults:")
    for idx, var in dash_missing.iterrows():
        print(f"   {var[key_col]}")
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    vars_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"\n💾 Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Fill defaults
    print(f"\n🔧 Filling default_value...")
    for idx in dash_missing.index:
        var_key = vars_df.at[idx, key_col]
        default_val = determine_dashboard_default(var_key)
        vars_df.at[idx, 'default_value'] = default_val
        print(f"   {var_key}: {default_val}")
    
    # Save
    vars_df.to_csv(MASTER_VARS, index=False, encoding='utf-8-sig')
    print(f"\n✅ Saved!")
    
    # Verify
    verify_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False)
    dash_verify = verify_df[
        verify_df[key_col].astype(str).str.contains(pattern, na=False, case=False, regex=True)
    ]
    missing_after = len(dash_verify[dash_verify['default_value'].isna() | (dash_verify['default_value'] == '')])
    
    print(f"\n✅ Verification:")
    print(f"   Dashboard vars: {len(dash_verify)}")
    print(f"   Missing: {missing_after}")
    print(f"   Coverage: {(len(dash_verify)-missing_after)/len(dash_verify)*100:.1f}%")
    
    print("\n🏆 SUCCESS!")
    print("="*80)


if __name__ == "__main__":
    main()

