#!/usr/bin/env python3
"""Extract missing operations and add them to Master_OpenAPI.yaml"""

import re
import yaml

# List of missing operations
missing_ops = [
    'dash_auth_login', 'dash_auth_logout', 'dash_auth_me', 'dash_auth_refresh',
    'dash_dashboards_activity', 'dash_dashboards_export', 'dash_dashboards_get',
    'dash_dashboards_list', 'dash_dashboards_refresh', 'dash_dashboards_stats',
    'dash_health_check', 'dash_rbac_bar_action_check', 'dash_rbac_bar_check',
    'dash_rbac_check', 'dash_user_pinned_dashboards_get', 'dash_user_pinned_dashboards_update',
    'dash_user_preferences_get', 'dash_user_preferences_update', 'mkt_attribution_get',
    'mkt_channels_get', 'mkt_channels_list', 'mkt_channels_update', 'mkt_metrics_get',
    'mkt_offers_create', 'mkt_offers_delete', 'mkt_offers_get', 'mkt_offers_list',
    'mkt_offers_update', 'mkt_partners_list', 'mkt_stats_get'
]

def extract_operation_block(content, operation_id):
    """Extract the complete operation block for a given operationId."""
    # Find the operation
    pattern = rf'(  /[^\n]+:\n(?:    \w+:\n)?      operationId: {operation_id}\n(?:.*?\n)*?(?=  /|components:|$))'
    match = re.search(pattern, content, re.MULTILINE | re.DOTALL)
    
    if match:
        return match.group(1).rstrip()
    return None

def main():
    print("Reading external OpenAPI file...")
    with open('ززززززززززززززززززززززOpenAPI.yaml', 'r', encoding='utf-8') as f:
        external_content = f.read()
    
    print("Reading current Master_OpenAPI.yaml...")
    with open('oas/Master_OpenAPI.yaml', 'r', encoding='utf-8') as f:
        current_content = f.read()
    
    # Find where to insert (before components section)
    components_match = re.search(r'^components:', current_content, re.MULTILINE)
    if not components_match:
        print("ERROR: Could not find components section!")
        return
    
    insert_pos = components_match.start()
    
    print(f"\nExtracting {len(missing_ops)} missing operations...")
    extracted_ops = []
    
    for op_id in missing_ops:
        print(f"  Extracting {op_id}...")
        op_block = extract_operation_block(external_content, op_id)
        if op_block:
            extracted_ops.append(op_block)
            print(f"    ✓ Found")
        else:
            print(f"    ✗ NOT FOUND!")
    
    if not extracted_ops:
        print("\nNo operations extracted!")
        return
    
    # Insert operations
    new_content = (
        current_content[:insert_pos] +
        '\n'.join(extracted_ops) + '\n' +
        current_content[insert_pos:]
    )
    
    print(f"\nWriting updated Master_OpenAPI.yaml...")
    with open('oas/Master_OpenAPI.yaml', 'w', encoding='utf-8') as f:
        f.write(new_content)
    
    print(f"✓ Successfully added {len(extracted_ops)} operations!")

if __name__ == '__main__':
    main()

