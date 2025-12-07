#!/usr/bin/env python3
"""
FIN Task 001: Fix Operation Prefixes
====================================
Fix 53 operations without FIN: prefix
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_OPERATIONS_UNIVERSE_normalized_backup_fin1_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
TARGET_CODE = "FIN"


def main():
    """Fix FIN prefixes"""
    print("="*80)
    print("FIN TASK 001: Fix Operation Prefixes")
    print("="*80)
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    
    # Find FIN ops without FIN: prefix
    fin_ops = ops_df[ops_df['service_code'] == TARGET_CODE].copy()
    fin_without_prefix = fin_ops[~fin_ops['op_uid'].astype(str).str.startswith('FIN:')].copy()
    
    print(f"\n📊 FIN operations: {len(fin_ops)}")
    print(f"📊 Without FIN: prefix: {len(fin_without_prefix)}")
    
    if len(fin_without_prefix) == 0:
        print("✅ All FIN operations have correct prefix!")
        return
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    ops_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    
    # Fix prefixes
    print(f"\n🔧 Fixing prefixes...")
    for idx in fin_without_prefix.index:
        old_uid = ops_df.at[idx, 'op_uid']
        
        if ':' in old_uid:
            parts = old_uid.split(':', 2)
            if len(parts) >= 3:
                method = parts[1]
                path = parts[2]
                new_uid = f"FIN:{method}:{path}"
            else:
                new_uid = f"FIN:{old_uid}"
        else:
            new_uid = f"FIN:{old_uid}"
        
        ops_df.at[idx, 'op_uid'] = new_uid
    
    # Save
    ops_df.to_csv(MASTER_OPS, index=False, encoding='utf-8-sig')
    print(f"✅ Fixed {len(fin_without_prefix)} prefixes")
    
    # Verify
    verify_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    fin_verify = verify_df[verify_df['service_code'] == TARGET_CODE]
    with_prefix = fin_verify['op_uid'].astype(str).str.startswith('FIN:').sum()
    
    print(f"\n✅ Verification: {with_prefix}/{len(fin_verify)} ({with_prefix/len(fin_verify)*100:.1f}%)")
    print("="*80)


if __name__ == "__main__":
    main()

