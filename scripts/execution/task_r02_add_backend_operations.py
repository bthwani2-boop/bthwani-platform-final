#!/usr/bin/env python3
"""
Task-R02: Add missing backend operations from controllers
Safe to execute: YES (adds new rows only)
Risk: LOW
Estimated time: ~10 minutes
"""

import pandas as pd
import sys
import re
from pathlib import Path

def discover_backend_operations():
    """Discover operations from NestJS controllers"""
    
    print("=" * 60)
    print("Task-R02: Add Missing Backend Operations")
    print("=" * 60)
    
    # Read current operations
    master_ops_path = Path("registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv")
    
    print(f"📖 Reading {master_ops_path}...")
    try:
        df_ops = pd.read_csv(master_ops_path, encoding='utf-8-sig', comment='#')
    except:
        df_ops = pd.read_csv(master_ops_path, encoding='latin1', comment='#')
    
    print(f"   Current operations: {len(df_ops)}")
    
    # Get existing op_uids
    existing_ops = set(df_ops['op_uid'].dropna())
    print(f"   Unique op_uids: {len(existing_ops)}")
    
    # Discover controllers
    services_path = Path("services")
    controller_files = list(services_path.rglob("*.controller.ts"))
    
    print(f"\n🔍 Scanning {len(controller_files)} controller files...")
    
    discovered_operations = []
    
    for controller_file in controller_files:
        try:
            content = controller_file.read_text(encoding='utf-8')
        except:
            continue
        
        # Extract service code from path (e.g., srv-dsh -> DSH)
        service_match = re.search(r'srv-([a-z]+)', str(controller_file))
        service_code = service_match.group(1).upper() if service_match else 'UNKNOWN'
        
        # Find @Get, @Post, @Put, @Patch, @Delete decorators
        # Pattern: @Method('path') or @Method("path")
        decorators = ['Get', 'Post', 'Put', 'Patch', 'Delete']
        
        for decorator in decorators:
            pattern = rf"@{decorator}\(['\"]([^'\"]+)['\"]\)"
            matches = re.findall(pattern, content)
            
            for path in matches:
                # Clean path
                path = path.strip()
                if not path.startswith('/'):
                    # Relative path - need to find controller base path
                    controller_pattern = r"@Controller\(['\"]([^'\"]+)['\"]\)"
                    controller_match = re.search(controller_pattern, content)
                    if controller_match:
                        base_path = controller_match.group(1)
                        full_path = f"/{base_path}/{path}".replace('//', '/')
                    else:
                        full_path = f"/{path}"
                else:
                    full_path = path
                
                # Create op_uid
                method = decorator.upper()
                op_uid = f"{service_code}:{method}:{full_path}"
                
                # Check if exists
                if op_uid not in existing_ops:
                    discovered_operations.append({
                        'op_uid': op_uid,
                        'op_type': 'api',
                        'service_code': service_code,
                        'http_method': method,
                        'path_or_route': full_path,
                        'surface_id': '',
                        'dashboard_tab_id': '',
                        'action_id': f"{method.lower()}_{path.replace('/', '_').replace(':', '')}",
                        'source_file': str(controller_file.relative_to('.')),
                        'is_from_openapi': False,
                        'is_from_code': True,
                        'is_from_ui': False,
                        'extracted_at': pd.Timestamp.now().isoformat(),
                        'consolidated_at': pd.Timestamp.now().isoformat(),
                        'priority_score': 100,
                        'duplicate_group': '',
                        'conflict_resolved': True,
                        'category': 'backend_implementation',
                        'complexity_score': 5,
                        'service_domain': service_code,
                        'oas_key': f"{method} {full_path}",
                        'trace_key': f"{method} {full_path}"
                    })
    
    print(f"\n📊 Discovery results:")
    print(f"   Total discovered: {len(discovered_operations)}")
    print(f"   New (not in Master): {len(discovered_operations)}")
    
    if not discovered_operations:
        print("\n✅ No new operations found - all controllers are already documented!")
        return True
    
    # Show breakdown by service
    if discovered_operations:
        df_new = pd.DataFrame(discovered_operations)
        print(f"\n   Breakdown by service:")
        for service, count in df_new['service_code'].value_counts().items():
            print(f"      {service}: {count}")
        
        # Add to master
        df_combined = pd.concat([df_ops, df_new], ignore_index=True)
        
        # Sort by service_code and path
        df_combined = df_combined.sort_values(['service_code', 'path_or_route'])
        
        # Save
        print(f"\n💾 Saving to {master_ops_path}...")
        df_combined.to_csv(master_ops_path, index=False, encoding='utf-8-sig')
        
        print("\n" + "=" * 60)
        print("✅ Task-R02 COMPLETE")
        print("=" * 60)
        print(f"Added {len(discovered_operations)} new operations")
    
    return True

if __name__ == "__main__":
    try:
        success = discover_backend_operations()
        sys.exit(0 if success else 1)
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

