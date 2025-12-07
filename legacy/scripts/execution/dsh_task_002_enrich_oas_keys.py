#!/usr/bin/env python3
"""
DSH Task 002: Enrich oas_key in Universe
========================================
Fill missing oas_key values in Master_OPERATIONS_UNIVERSE_normalized.csv
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_OPERATIONS_UNIVERSE_normalized_backup_dsh2_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
TARGET_CODE = "DSH"


def main():
    """Enrich oas_key for DSH operations"""
    print("="*80)
    print("DSH TASK 002: Enrich oas_key in Universe")
    print("="*80)
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    
    # Filter DSH
    dsh_ops = ops_df[ops_df['service_code'] == TARGET_CODE].copy()
    dsh_oas = oas_df[oas_df['service_code'] == TARGET_CODE].copy()
    
    print(f"\n📊 DSH Operations: {len(dsh_ops)}")
    print(f"📊 DSH OAS: {len(dsh_oas)}")
    
    # Check if oas_key column exists
    if 'oas_key' not in ops_df.columns:
        print("\n⚠️  Column 'oas_key' not found - creating it")
        ops_df['oas_key'] = ''
    
    # Find operations without oas_key
    dsh_without_oas = dsh_ops[dsh_ops['oas_key'].isna() | (dsh_ops['oas_key'] == '')].copy()
    print(f"\n📊 DSH operations without oas_key: {len(dsh_without_oas)}")
    
    if len(dsh_without_oas) == 0:
        print("✅ All DSH operations have oas_key!")
        return
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    ops_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    
    # Create mapping from OAS
    oas_map = {}
    for _, row in dsh_oas.iterrows():
        key = f"{row['method']}:{row['path']}"
        oas_map[key] = row['operation_id']
    
    # Fill oas_key
    print(f"\n🔧 Filling oas_key values...")
    filled = 0
    for idx in dsh_without_oas.index:
        method = ops_df.at[idx, 'http_method']
        path = ops_df.at[idx, 'path_or_route']
        key = f"{method}:{path}"
        
        if key in oas_map:
            ops_df.at[idx, 'oas_key'] = oas_map[key]
            filled += 1
    
    print(f"   Filled: {filled} oas_key values")
    
    # Save
    ops_df.to_csv(MASTER_OPS, index=False, encoding='utf-8-sig')
    print(f"\n✅ Saved!")
    
    # Verify
    verify_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    dsh_verify = verify_df[verify_df['service_code'] == TARGET_CODE]
    with_oas = len(dsh_verify[dsh_verify['oas_key'].notna() & (dsh_verify['oas_key'] != '')])
    
    print(f"\n✅ Verification:")
    print(f"   DSH operations with oas_key: {with_oas}/{len(dsh_verify)}")
    print(f"   Coverage: {with_oas / len(dsh_verify) * 100:.1f}%")
    
    print("\n🏆 SUCCESS!")
    print("="*80)


if __name__ == "__main__":
    main()

