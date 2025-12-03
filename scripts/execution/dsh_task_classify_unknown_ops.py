#!/usr/bin/env python3
"""
DSH Task: Classify UNKNOWN Operations
=====================================
Classify 19 UNKNOWN operations with DSH-like paths to DSH service.
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_OPERATIONS_UNIVERSE_normalized_backup_dsh_unknown_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
TARGET_CODE = "DSH"


def main():
    """Classify UNKNOWN DSH-like operations"""
    print("="*80)
    print("DSH TASK: Classify UNKNOWN Operations")
    print("="*80)
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    
    # Find UNKNOWN ops with DSH-like paths
    unknown_dsh = ops_df[
        ((ops_df['service_code'] == 'UNKNOWN') | 
         (ops_df['service_code'].isna()) | 
         (ops_df['service_code'] == '')) &
        (ops_df['path_or_route'].astype(str).str.contains('/dls/|/dsh/|/delivery/', na=False, case=False, regex=True))
    ].copy()
    
    print(f"\n📊 UNKNOWN DSH-like operations: {len(unknown_dsh)}")
    
    if len(unknown_dsh) == 0:
        print("✅ No UNKNOWN DSH-like operations found!")
        return
    
    # Show sample
    print(f"\n📋 Sample operations (Before):")
    for idx, op in unknown_dsh.head(10).iterrows():
        print(f"   {op['op_uid']:<60} | service_code={op['service_code']}")
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    ops_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"\n💾 Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Classify to DSH
    print(f"\n🔧 Classifying {len(unknown_dsh)} operations to DSH...")
    
    for idx in unknown_dsh.index:
        old_uid = ops_df.at[idx, 'op_uid']
        
        # Update service_code
        ops_df.at[idx, 'service_code'] = TARGET_CODE
        
        # Fix op_uid prefix
        if not old_uid.startswith('DSH:'):
            if ':' in old_uid:
                parts = old_uid.split(':', 2)
                if len(parts) >= 3:
                    method = parts[1]
                    path = parts[2]
                    new_uid = f"DSH:{method}:{path}"
                else:
                    new_uid = f"DSH:{old_uid}"
            else:
                new_uid = f"DSH:{old_uid}"
            
            ops_df.at[idx, 'op_uid'] = new_uid
            print(f"   {old_uid} → {new_uid}")
    
    # Save
    ops_df.to_csv(MASTER_OPS, index=False, encoding='utf-8-sig')
    print(f"\n✅ Saved!")
    
    # Verify
    verify_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    dsh_ops = verify_df[verify_df['service_code'] == TARGET_CODE]
    
    print(f"\n✅ Verification:")
    print(f"   Total DSH operations: {len(dsh_ops)}")
    print(f"   (was 411, now {len(dsh_ops)})")
    
    print("\n🏆 SUCCESS - UNKNOWN ops classified!")
    print("="*80)


if __name__ == "__main__":
    main()

