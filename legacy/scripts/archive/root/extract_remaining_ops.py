#!/usr/bin/env python3
"""Extract remaining 6 operations with improved pattern matching"""

import re

remaining_ops = [
    'dash_user_pinned_dashboards_update',
    'dash_user_preferences_update',
    'mkt_channels_update',
    'mkt_offers_create',
    'mkt_offers_delete',
    'mkt_offers_update'
]

def extract_operation_improved(content, operation_id):
    """Extract operation with improved pattern - handles POST/PUT/PATCH under same path."""
    # Find the line with operationId
    lines = content.split('\n')
    op_line_idx = None
    
    for i, line in enumerate(lines):
        if f'operationId: {operation_id}' in line:
            op_line_idx = i
            break
    
    if op_line_idx is None:
        return None
    
    # Go back to find the HTTP method (post:/put:/patch:/delete:)
    method_line_idx = op_line_idx
    for i in range(op_line_idx, max(0, op_line_idx - 10), -1):
        if re.match(r'^\s+(post|put|patch|delete|get):', lines[i]):
            method_line_idx = i
            break
    
    # Extract from method line until next path or components
    result_lines = []
    indent_level = len(lines[method_line_idx]) - len(lines[method_line_idx].lstrip())
    
    for i in range(method_line_idx, len(lines)):
        line = lines[i]
        
        # Stop at next method at same level or path or components
        if i > method_line_idx:
            line_indent = len(line) - len(line.lstrip())
            if line_indent <= indent_level and line.strip():
                if re.match(r'^\s+(post|put|patch|delete|get|/|components):', line):
                    break
        
        result_lines.append(line)
    
    return '\n'.join(result_lines)

def main():
    print("Reading external OpenAPI file...")
    with open('ززززززززززززززززززززززOpenAPI.yaml', 'r', encoding='utf-8') as f:
        external_content = f.read()
    
    print(f"\nExtracting {len(remaining_ops)} remaining operations...\n")
    
    all_ops = []
    for op_id in remaining_ops:
        print(f"Extracting {op_id}...")
        op_block = extract_operation_improved(external_content, op_id)
        if op_block:
            all_ops.append(op_block)
            print(f"  ✓ Found ({len(op_block)} chars)")
        else:
            print(f"  ✗ NOT FOUND!")
    
    if all_ops:
        # Read current Master file
        with open('oas/Master_OpenAPI.yaml', 'r', encoding='utf-8') as f:
            current_content = f.read()
        
        # Find components section
        components_match = re.search(r'^components:', current_content, re.MULTILINE)
        if components_match:
            insert_pos = components_match.start()
            new_content = (
                current_content[:insert_pos] +
                '\n'.join(all_ops) + '\n' +
                current_content[insert_pos:]
            )
            
            with open('oas/Master_OpenAPI.yaml', 'w', encoding='utf-8') as f:
                f.write(new_content)
            
            print(f"\n✓ Successfully added {len(all_ops)} operations!")
        else:
            print("\nERROR: Could not find components section!")
    else:
        print("\nNo operations extracted!")

if __name__ == '__main__':
    main()

