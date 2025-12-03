#!/usr/bin/env python3
"""
Task-R06: Sync Master_OAS_OPERATIONS.csv from Master_OpenAPI.yaml
Safe to execute: YES
Risk: LOW
Estimated time: ~3 minutes
"""

import yaml
import pandas as pd
import sys
from pathlib import Path

def sync_oas_operations():
    """Re-extract operations from Master_OpenAPI.yaml to Master_OAS_OPERATIONS.csv"""
    
    print("=" * 60)
    print("Task-R06: Sync Master_OAS_OPERATIONS")
    print("=" * 60)
    
    # Paths
    master_openapi_path = Path("oas/Master_OpenAPI.yaml")
    master_oas_ops_path = Path("registry/master-ops/Master_OAS_OPERATIONS.csv")
    
    if not master_openapi_path.exists():
        print(f"❌ Error: {master_openapi_path} not found")
        return False
    
    print(f"📖 Reading {master_openapi_path}...")
    print("   (This may take a moment - file is large)")
    print("   ⚠️  File has YAML syntax errors - using alternative extraction method")
    
    # Alternative: extract operations using regex instead of full YAML parsing
    # This is more robust for large files with minor syntax issues
    import re
    
    try:
        with open(master_openapi_path, 'r', encoding='utf-8') as f:
            content = f.read()
    except Exception as e:
        print(f"❌ Error reading file: {e}")
        return False
    
    # Extract paths using regex (more robust than full YAML parsing)
    path_pattern = r'^\s{2}(/api/[^\s:]+):'
    paths = re.findall(path_pattern, content, re.MULTILINE)
    print(f"   Found {len(paths)} paths")
    
    # Extract all operations
    operations = []
    
    # Pattern for operation blocks
    for path in paths:
        # Find all HTTP methods for this path
        path_escaped = re.escape(path)
        
        # Look for method blocks (get:, post:, etc.) after this path
        method_pattern = f'{path_escaped}:.*?^\\s{{4}}(get|post|put|patch|delete|options|head):'
        methods_found = re.findall(method_pattern, content, re.MULTILINE | re.DOTALL)
        
        # For each method, extract operationId and tags
        for method in ['get', 'post', 'put', 'patch', 'delete', 'options', 'head']:
            # Look for this specific method under this path
            operation_pattern = f'{path_escaped}:.*?^\\s{{4}}{method}:.*?operationId:\\s*([^\\n]+)'
            operation_match = re.search(operation_pattern, content, re.MULTILINE | re.DOTALL)
            
            if operation_match:
                operation_id = operation_match.group(1).strip()
                
                # Try to find tags
                tags_pattern = f'operationId:\\s*{re.escape(operation_id)}.*?tags:.*?-\\s*([^\\n]+)'
                tags_match = re.search(tags_pattern, content, re.MULTILINE | re.DOTALL)
                
                service_code = 'GENERAL'
                if tags_match:
                    service_code = tags_match.group(1).strip()
                
                # Try to find summary
                summary_pattern = f'operationId:\\s*{re.escape(operation_id)}.*?summary:\\s*([^\\n]+)'
                summary_match = re.search(summary_pattern, content, re.MULTILINE | re.DOTALL)
                summary = summary_match.group(1).strip() if summary_match else ''
                
                operations.append({
                    'operation_id': operation_id,
                    'method': method.upper(),
                    'path': path,
                    'service_code': service_code,
                    'summary': summary,
                })
    
    print(f"   Extracted {len(operations)} operations")
    
    # Create DataFrame
    df = pd.DataFrame(operations)
    
    # Sort by path and method
    df = df.sort_values(['path', 'method'])
    
    # Save to CSV
    print(f"\n💾 Saving to {master_oas_ops_path}...")
    df.to_csv(master_oas_ops_path, index=False, encoding='utf-8-sig')
    
    # Show statistics
    print("\n📊 Statistics:")
    print(f"   Total operations: {len(df)}")
    print(f"   Unique paths: {df['path'].nunique()}")
    print(f"   Methods breakdown:")
    for method, count in df['method'].value_counts().items():
        print(f"      {method}: {count}")
    
    print("\n   Service breakdown:")
    for service, count in df['service_code'].value_counts().head(10).items():
        print(f"      {service}: {count}")
    
    print("\n" + "=" * 60)
    print("✅ Task-R06 COMPLETE")
    print("=" * 60)
    print(f"Master_OAS_OPERATIONS.csv synced with {len(df)} operations")
    
    return True

if __name__ == "__main__":
    try:
        success = sync_oas_operations()
        sys.exit(0 if success else 1)
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

