#!/usr/bin/env python3
"""
MRF-TASK-002: Update Master_OAS_OPERATIONS
===========================================
"""

import pandas as pd
import yaml
from pathlib import Path

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
GENERATED_OPENAPI = REPO_ROOT / "oas/services/mrf/openapi_generated.yaml"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
SERVICE_CODE = "MRF"


def main():
    """Main execution"""
    print("=" * 80)
    print("MRF-TASK-002: Update Master_OAS_OPERATIONS")
    print("=" * 80)
    
    # Load OpenAPI
    print(f"\n📥 Loading generated OpenAPI...")
    with open(GENERATED_OPENAPI, 'r', encoding='utf-8') as f:
        openapi_spec = yaml.safe_load(f)
    
    # Load Master_OAS
    print(f"\n📥 Loading Master_OAS_OPERATIONS...")
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    
    print(f"✅ Loaded {len(oas_df)} existing operations")
    
    # Remove existing MRF
    service_col = 'service_code' if 'service_code' in oas_df.columns else 'service'
    existing = oas_df[oas_df[service_col] == SERVICE_CODE].shape[0] if service_col in oas_df.columns else 0
    
    if existing > 0:
        oas_df = oas_df[oas_df[service_col] != SERVICE_CODE].copy()
        print(f"✅ Removed {existing} existing MRF operations")
    
    # Extract from OpenAPI
    print(f"\n🔨 Extracting operations...")
    new_operations = []
    
    for path, path_item in openapi_spec.get('paths', {}).items():
        for method, operation in path_item.items():
            if method.upper() not in ['GET', 'POST', 'PATCH', 'PUT', 'DELETE']:
                continue
            
            new_operations.append({
                'service_code': SERVICE_CODE,
                'service': SERVICE_CODE,
                'method': method.upper(),
                'path': path,
                'operationId': operation.get('operationId', ''),
                'summary': operation.get('summary', ''),
                'tags': ','.join(operation.get('tags', [])),
                'deprecated': operation.get('deprecated', False)
            })
    
    print(f"✅ Extracted {len(new_operations)} operations")
    
    # Add to Master
    if new_operations:
        print(f"\n💾 Adding {len(new_operations)} MRF operations...")
        new_ops_df = pd.DataFrame(new_operations)
        updated_oas_df = pd.concat([oas_df, new_ops_df], ignore_index=True)
        updated_oas_df.to_csv(MASTER_OAS, index=False, encoding='utf-8-sig')
        print(f"✅ Saved {len(updated_oas_df)} total operations")
    
    # Summary
    print("\n" + "=" * 80)
    print("✅ MASTER_OAS UPDATE COMPLETE")
    print("=" * 80)
    print(f"\n📊 RESULTS:")
    print(f"  Previous MRF OAS:  {existing}")
    print(f"  New MRF OAS:       {len(new_operations)}")
    print(f"  Total OAS:         {len(updated_oas_df) if new_operations else len(oas_df)}")
    print("\n" + "=" * 80)
    
    return {"new": len(new_operations)}


if __name__ == "__main__":
    main()

