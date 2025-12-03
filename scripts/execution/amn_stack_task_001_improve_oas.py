#!/usr/bin/env python3
"""
AMN Stack Task 001: Improve OAS Parity
======================================
Add 25 operations to improve OpenAPI parity from 84.8% to 100%
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_OAS_OPERATIONS_backup_amn_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
TARGET_CODE = "AMN"


def main():
    """Improve AMN OAS parity"""
    print("="*80)
    print("AMN STACK TASK 001: Improve OAS Parity")
    print("="*80)
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    
    amn_ops = ops_df[ops_df['service_code'] == TARGET_CODE].copy()
    amn_oas = oas_df[oas_df['service_code'] == TARGET_CODE].copy()
    
    print(f"\n📊 AMN Operations: {len(amn_ops)}")
    print(f"📊 AMN OAS (before): {len(amn_oas)}")
    print(f"📊 Gap: {len(amn_ops) - len(amn_oas)} operations")
    
    # Find operations not in OAS
    oas_paths = set()
    if len(amn_oas) > 0 and 'path' in amn_oas.columns and 'method' in amn_oas.columns:
        for _, row in amn_oas.iterrows():
            if pd.notna(row['path']) and pd.notna(row['method']):
                oas_paths.add(f"{row['method']}:{row['path']}")
    
    universe_paths = set()
    missing_ops = []
    for _, op in amn_ops.iterrows():
        if pd.notna(op['path_or_route']) and pd.notna(op['http_method']):
            key = f"{op['http_method']}:{op['path_or_route']}"
            universe_paths.add(key)
            if key not in oas_paths:
                missing_ops.append(op)
    
    print(f"\n📊 Missing in OAS: {len(missing_ops)} operations")
    
    if len(missing_ops) == 0:
        print("✅ All AMN operations already in OAS!")
        return
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    oas_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    
    # Add missing operations
    print(f"\n🔧 Adding {len(missing_ops)} operations to Master_OAS...")
    
    new_ops = []
    for op in missing_ops:
        op_id = op['op_uid'].replace(':', '_').replace('/', '_').replace('{', '').replace('}', '')
        
        new_ops.append({
            'operation_id': op_id,
            'method': op['http_method'],
            'path': op['path_or_route'],
            'service_code': TARGET_CODE,
            'surface_id': op['surface_id'] if pd.notna(op['surface_id']) else '',
            'summary': f"{op['http_method']} {op['path_or_route']}",
            'description': f"AMN: {op['op_uid']}"
        })
    
    # Append
    oas_df = pd.concat([oas_df, pd.DataFrame(new_ops)], ignore_index=True)
    oas_df.to_csv(MASTER_OAS, index=False, encoding='utf-8-sig')
    
    print(f"✅ Added {len(new_ops)} operations")
    
    # Verify
    verify_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    amn_oas_after = verify_df[verify_df['service_code'] == TARGET_CODE]
    parity = len(amn_oas_after) / len(amn_ops) * 100
    
    print(f"\n✅ Verification:")
    print(f"   AMN OAS (after): {len(amn_oas_after)}/{len(amn_ops)}")
    print(f"   Parity: {parity:.1f}%")
    
    print("\n🏆 SUCCESS!")
    print("="*80)


if __name__ == "__main__":
    main()

