#!/usr/bin/env python3
"""
Task-R05: Add missing runtime vars from config files
Risk: LOW-MEDIUM
Estimated: 428 vars
"""

import pandas as pd
import sys
import re
from pathlib import Path

def add_runtime_vars():
    """Add missing runtime variables from config files"""
    
    print("=" * 60)
    print("Task-R05: Add Missing Runtime Vars")
    print("=" * 60)
    
    master_vars_path = Path("registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv")
    
    print(f"📖 Reading {master_vars_path}...")
    df_vars = pd.read_csv(master_vars_path, encoding='utf-8-sig', comment='#')
    
    print(f"   Current vars: {len(df_vars)}")
    
    # Get existing keys
    existing_keys = set(df_vars['key'].dropna())
    print(f"   Unique keys: {len(existing_keys)}")
    
    # Discover vars from config files
    services_path = Path("services")
    config_files = list(services_path.rglob("config/*.ts"))
    
    print(f"\n🔍 Scanning {len(config_files)} config files...")
    
    discovered_vars = []
    
    for config_file in config_files:
        try:
            content = config_file.read_text(encoding='utf-8')
        except:
            continue
        
        # Extract service code
        service_match = re.search(r'srv-([a-z]+)', str(config_file))
        service_code = service_match.group(1).upper() if service_match else 'UNKNOWN'
        
        # Pattern 1: process.env.VAR_NAME
        env_pattern = r'process\.env\.([A-Z_][A-Z0-9_]+)'
        env_vars = re.findall(env_pattern, content)
        
        for var_name in env_vars:
            var_key = f"VAR_{var_name}" if not var_name.startswith('VAR_') else var_name
            
            if var_key not in existing_keys:
                # Try to find description from comments
                desc_pattern = rf'//.*{var_name}.*'
                desc_match = re.search(desc_pattern, content)
                description = desc_match.group(0).replace('//', '').strip() if desc_match else f"Configuration variable: {var_name.lower()}"
                
                # Try to infer type from usage
                type_val = 'string'  # default
                if re.search(rf'{var_name}.*===|!==|>|<|>=|<=', content):
                    type_val = 'number'
                elif re.search(rf'(true|false).*{var_name}|{var_name}.*(true|false)', content):
                    type_val = 'boolean'
                
                discovered_vars.append({
                    'key': var_key,
                    'description': description,
                    'service': service_code,
                    'type': type_val,
                    'default_value': '',
                    'required': 'false',
                    'source_file': str(config_file.relative_to('.'))
                })
                
                existing_keys.add(var_key)
        
        # Pattern 2: ConfigService.get('KEY')
        config_pattern = r"['\"]([A-Z_][A-Z0-9_]+)['\"]"
        config_vars = re.findall(config_pattern, content)
        
        for var_name in config_vars:
            var_key = f"VAR_{var_name}" if not var_name.startswith('VAR_') else var_name
            
            if var_key not in existing_keys and len(var_name) > 3:
                discovered_vars.append({
                    'key': var_key,
                    'description': f"Configuration variable: {var_name.lower()}",
                    'service': service_code,
                    'type': 'string',
                    'default_value': '',
                    'required': 'false',
                    'source_file': str(config_file.relative_to('.'))
                })
                
                existing_keys.add(var_key)
    
    print(f"\n📊 Discovery results:")
    print(f"   Total discovered: {len(discovered_vars)}")
    
    if not discovered_vars:
        print("\n✅ No new runtime vars found - all are already documented!")
        return True
    
    # Show breakdown
    df_new = pd.DataFrame(discovered_vars)
    print(f"\n   Breakdown by service:")
    for service, count in df_new['service'].value_counts().items():
        print(f"      {service}: {count}")
    
    # Add to master
    df_combined = pd.concat([df_vars, df_new], ignore_index=True)
    df_combined = df_combined.sort_values(['service', 'key'])
    
    # Save
    print(f"\n💾 Saving to {master_vars_path}...")
    df_combined.to_csv(master_vars_path, index=False, encoding='utf-8-sig')
    
    print("\n" + "=" * 60)
    print("✅ Task-R05 COMPLETE")
    print("=" * 60)
    print(f"Added {len(discovered_vars)} new runtime variables")
    
    return True

if __name__ == "__main__":
    try:
        success = add_runtime_vars()
        sys.exit(0 if success else 1)
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

