#!/usr/bin/env python3
"""
AMN-TASK-004: Update Master_OAS_OPERATIONS
===========================================
Extract operations from generated OpenAPI and add to Master OAS
"""

import pandas as pd
import yaml
from pathlib import Path

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
GENERATED_OPENAPI = REPO_ROOT / "oas/services/amn/openapi_generated.yaml"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
SERVICE_CODE = "AMN"


def main():
    """Main execution"""
    print("=" * 80)
    print("AMN-TASK-004: Update Master_OAS_OPERATIONS")
    print("=" * 80)
    
    # Load generated OpenAPI
    print(f"\n📥 Loading generated OpenAPI...")
    with open(GENERATED_OPENAPI, 'r', encoding='utf-8') as f:
        openapi_spec = yaml.safe_load(f)
    
    print(f"✅ Loaded OpenAPI spec")
    
    # Load Master_OAS_OPERATIONS
    print(f"\n📥 Loading Master_OAS_OPERATIONS...")
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    
    print(f"✅ Loaded {len(oas_df)} existing OAS operations")
    
    # Remove existing AMN operations
    service_col = 'service_code' if 'service_code' in oas_df.columns else 'service'
    existing_amn = oas_df[oas_df[service_col] == SERVICE_CODE].shape[0] if service_col in oas_df.columns else 0
    
    print(f"\n🧹 Removing {existing_amn} existing AMN operations...")
    if existing_amn > 0:
        oas_df = oas_df[oas_df[service_col] != SERVICE_CODE].copy()
    
    # Extract from OpenAPI
    print(f"\n🔨 Extracting operations from OpenAPI...")
    new_operations = []
    
    for path, path_item in openapi_spec.get('paths', {}).items():
        for method, operation in path_item.items():
            if method.upper() not in ['GET', 'POST', 'PATCH', 'PUT', 'DELETE']:
                continue
            
            op_entry = {
                'service_code': SERVICE_CODE,
                'service': SERVICE_CODE,
                'method': method.upper(),
                'path': path,
                'operationId': operation.get('operationId', ''),
                'summary': operation.get('summary', ''),
                'tags': ','.join(operation.get('tags', [])),
                'deprecated': operation.get('deprecated', False)
            }
            
            new_operations.append(op_entry)
    
    print(f"✅ Extracted {len(new_operations)} operations")
    
    # Add to Master_OAS
    if new_operations:
        print(f"\n💾 Adding {len(new_operations)} AMN operations...")
        new_ops_df = pd.DataFrame(new_operations)
        updated_oas_df = pd.concat([oas_df, new_ops_df], ignore_index=True)
        updated_oas_df.to_csv(MASTER_OAS, index=False, encoding='utf-8-sig')
        print(f"✅ Saved {len(updated_oas_df)} total OAS operations")
    
    # Summary
    print("\n" + "=" * 80)
    print("✅ MASTER_OAS UPDATE COMPLETE")
    print("=" * 80)
    print(f"\n📊 RESULTS:")
    print(f"  Previous AMN OAS:      {existing_amn}")
    print(f"  New AMN OAS:           {len(new_operations)}")
    print(f"  Total OAS:             {len(updated_oas_df) if new_operations else len(oas_df)}")
    print("\n" + "=" * 80)
    
    return {
        "previous": existing_amn,
        "new": len(new_operations),
        "total": len(updated_oas_df) if new_operations else len(oas_df)
    }


if __name__ == "__main__":
    main()

