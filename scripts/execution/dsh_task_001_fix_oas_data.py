#!/usr/bin/env python3
"""
DSH Task 001: Fix Master_OAS_OPERATIONS Data Quality
===================================================
The Master_OAS_OPERATIONS.csv has data quality issues:
- Many rows have wrong paths (all showing /api/amn/captain/negotiations)
- service_code values are inconsistent
- Need to rebuild from Universe + actual OpenAPI files
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_OAS_OPERATIONS_backup_dsh1_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
TARGET_CODE = "DSH"


def main():
    """Fix Master_OAS_OPERATIONS for DSH"""
    print("="*80)
    print("DSH TASK 001: Fix Master_OAS_OPERATIONS Data Quality")
    print("="*80)
    print("⚠️  CRITICAL: Master_OAS has data corruption!")
    print("   Strategy: Rebuild DSH entries from Universe")
    
    # Load
    print("\n📥 Loading data...")
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    
    print(f"✅ Universe: {len(ops_df)} operations")
    print(f"✅ OAS: {len(oas_df)} operations")
    
    # Find DSH operations in Universe
    dsh_ops = ops_df[ops_df['service_code'] == TARGET_CODE].copy()
    print(f"\n📊 DSH Operations in Universe: {len(dsh_ops)}")
    
    # Backup
    print(f"\n💾 Creating backup...")
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    oas_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"✅ Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Remove existing DSH entries from OAS (they're corrupted)
    print(f"\n🔧 Removing corrupted DSH entries from Master_OAS...")
    oas_df_clean = oas_df[oas_df['service_code'] != TARGET_CODE].copy()
    print(f"   Removed: {len(oas_df) - len(oas_df_clean)} rows")
    
    # Build new DSH OAS entries from Universe
    print(f"\n🔧 Building new DSH OAS entries from Universe...")
    new_dsh_oas = []
    
    for _, op in dsh_ops.iterrows():
        if pd.notna(op['http_method']) and pd.notna(op['path_or_route']):
            op_id = op['op_uid'].replace(':', '_').replace('/', '_').replace('{', '').replace('}', '').replace('(', '').replace(')', '')
            
            new_dsh_oas.append({
                'operation_id': op_id,
                'method': op['http_method'],
                'path': op['path_or_route'],
                'service_code': TARGET_CODE,
                'summary': f"{op['http_method']} {op['path_or_route']}",
                'service': TARGET_CODE,
                'operationId': op_id,
                'tags': op['surface_id'] if pd.notna(op['surface_id']) else '',
                'deprecated': False,
                'surface_id': op['surface_id'] if pd.notna(op['surface_id']) else '',
                'description': f"DSH: {op['op_uid']}"
            })
    
    print(f"   Created: {len(new_dsh_oas)} new DSH OAS entries")
    
    # Combine
    new_oas_df = pd.concat([oas_df_clean, pd.DataFrame(new_dsh_oas)], ignore_index=True)
    
    # Save
    print(f"\n💾 Saving updated Master_OAS...")
    new_oas_df.to_csv(MASTER_OAS, index=False, encoding='utf-8-sig')
    print(f"✅ Saved: {len(new_oas_df)} total operations")
    
    # Verify
    print(f"\n✅ Verification:")
    verify_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    dsh_oas_count = len(verify_df[verify_df['service_code'] == TARGET_CODE])
    print(f"   DSH operations in Master_OAS: {dsh_oas_count}")
    print(f"   DSH operations in Universe: {len(dsh_ops)}")
    print(f"   Match: {dsh_oas_count == len(dsh_ops)}")
    
    if dsh_oas_count == len(dsh_ops):
        print("\n🏆 SUCCESS - DSH OAS data fixed!")
    else:
        print(f"\n⚠️  WARNING - Mismatch: {abs(dsh_oas_count - len(dsh_ops))} operations")
    
    print("\n" + "="*80)
    print("Task 001 Complete!")
    print("="*80)


if __name__ == "__main__":
    main()

