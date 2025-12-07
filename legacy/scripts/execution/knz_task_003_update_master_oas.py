#!/usr/bin/env python3
"""
KNZ-TASK-003: Update Master_OAS_OPERATIONS with generated OpenAPI
==================================================================
Extract operations from generated OpenAPI and add to Master OAS
"""

import pandas as pd
import yaml
from pathlib import Path

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
GENERATED_OPENAPI = REPO_ROOT / "oas/services/knz/openapi_generated.yaml"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
SERVICE_CODE = "KNZ"


def main():
    """Main execution"""
    print("=" * 80)
    print("KNZ-TASK-003: Update Master_OAS_OPERATIONS")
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
    
    # Remove existing KNZ operations
    print(f"\n🧹 Removing existing KNZ operations...")
    service_col = 'service_code' if 'service_code' in oas_df.columns else 'service'
    existing_knz = oas_df[oas_df[service_col] == SERVICE_CODE].shape[0] if service_col in oas_df.columns else 0
    
    if existing_knz > 0:
        oas_df = oas_df[oas_df[service_col] != SERVICE_CODE].copy()
        print(f"✅ Removed {existing_knz} existing KNZ operations")
    else:
        print(f"ℹ️  No existing KNZ operations to remove")
    
    # Extract operations from OpenAPI
    print(f"\n🔨 Extracting operations from generated OpenAPI...")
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
    
    print(f"✅ Extracted {len(new_operations)} operations from OpenAPI")
    
    # Add to Master_OAS_OPERATIONS
    if new_operations:
        print(f"\n💾 Adding {len(new_operations)} KNZ operations to Master_OAS_OPERATIONS...")
        
        new_ops_df = pd.DataFrame(new_operations)
        
        # Append
        updated_oas_df = pd.concat([oas_df, new_ops_df], ignore_index=True)
        
        # Save
        updated_oas_df.to_csv(MASTER_OAS, index=False, encoding='utf-8-sig')
        
        print(f"✅ Saved {len(updated_oas_df)} total OAS operations")
    
    # Summary
    print("\n" + "=" * 80)
    print("✅ MASTER_OAS UPDATE COMPLETE")
    print("=" * 80)
    print(f"\n📊 RESULTS:")
    print(f"  Previous KNZ OAS ops:    {existing_knz}")
    print(f"  New KNZ OAS ops:         {len(new_operations)}")
    print(f"  Total OAS ops:           {len(updated_oas_df) if new_operations else len(oas_df)}")
    print(f"\n✅ Master_OAS_OPERATIONS updated successfully!")
    print("\n" + "=" * 80)
    
    return {
        "previous_knz_ops": existing_knz,
        "new_knz_ops": len(new_operations),
        "total_ops": len(updated_oas_df) if new_operations else len(oas_df)
    }


if __name__ == "__main__":
    main()

