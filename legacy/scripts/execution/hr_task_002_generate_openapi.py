#!/usr/bin/env python3
"""
HR Task 002: Generate OpenAPI
=============================
Generate OpenAPI entries for 82 HR operations (0% → 100%)
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_OAS_OPERATIONS_backup_hr_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
TARGET_CODE = "HR"


def main():
    """Generate OpenAPI for HR"""
    print("="*80)
    print("HR TASK 002: Generate OpenAPI")
    print("="*80)
    print("⚠️  Creating OpenAPI entries for HR operations")
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    
    # Find HR operations
    hr_ops = ops_df[ops_df['service_code'] == TARGET_CODE].copy()
    hr_oas = oas_df[oas_df['service_code'] == TARGET_CODE].copy()
    
    print(f"\n📊 HR Operations: {len(hr_ops)}")
    print(f"📊 HR in OAS: {len(hr_oas)}")
    print(f"📊 Missing: {len(hr_ops) - len(hr_oas)}")
    
    if len(hr_ops) - len(hr_oas) == 0:
        print("✅ All HR operations already in OAS!")
        return
    
    # Find operations not in OAS
    existing_ops = set(hr_oas['operation_id'].astype(str)) if 'operation_id' in hr_oas.columns else set(hr_oas['OperationId'].astype(str)) if 'OperationId' in hr_oas.columns else set()
    
    hr_ops_to_add = hr_ops[~hr_ops['op_uid'].isin(existing_ops)].copy()
    
    print(f"\n📋 Operations to add: {len(hr_ops_to_add)}")
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    oas_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"💾 Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Prepare new OAS entries
    print(f"\n🔧 Creating OAS entries...")
    
    new_entries = []
    for idx, op in hr_ops_to_add.iterrows():
        # Extract method and path
        op_uid = op['op_uid']
        parts = op_uid.split(':', 2)
        
        if len(parts) >= 3:
            service_code = parts[0]
            method = parts[1]
            path = parts[2]
        elif len(parts) == 2:
            service_code = TARGET_CODE
            method = parts[0]
            path = parts[1]
        else:
            service_code = TARGET_CODE
            method = 'GET'
            path = op_uid
        
        # Create OAS entry
        oas_entry = {
            'OperationId': op_uid,
            'http_method': method.upper(),
            'path': path,
            'service_code': TARGET_CODE,
            'oas_key': f'{TARGET_CODE}.{method.lower()}.{path.replace("/", ".").replace(":", "").replace("{", "").replace("}", "").strip(".")}',
            'summary': op.get('summary', '') if 'summary' in op.index else '',
            'description': op.get('description', '') if 'description' in op.index else '',
            'tags': TARGET_CODE,
            'operationId': op_uid
        }
        
        new_entries.append(oas_entry)
        
        if len(new_entries) <= 10:  # Show first 10
            print(f"   {op_uid}")
    
    if len(new_entries) > 10:
        print(f"   ... ({len(new_entries)} total)")
    
    # Add to OAS dataframe
    new_df = pd.DataFrame(new_entries)
    
    # Align columns with existing OAS
    for col in oas_df.columns:
        if col not in new_df.columns:
            new_df[col] = ''
    
    # Ensure same column order
    new_df = new_df[oas_df.columns]
    
    # Append
    updated_oas = pd.concat([oas_df, new_df], ignore_index=True)
    
    # Save
    updated_oas.to_csv(MASTER_OAS, index=False, encoding='utf-8-sig')
    print(f"\n✅ Saved!")
    
    # Verify
    verify_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    hr_verify = verify_df[verify_df['service_code'] == TARGET_CODE]
    
    print(f"\n✅ Verification:")
    print(f"   HR in OAS: {len(hr_verify)}/{len(hr_ops)} ({len(hr_verify)/len(hr_ops)*100:.1f}%)")
    
    print("\n🏆 SUCCESS!")
    print("="*80)


if __name__ == "__main__":
    main()

