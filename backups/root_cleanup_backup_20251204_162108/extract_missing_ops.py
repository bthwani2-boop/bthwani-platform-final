#!/usr/bin/env python3
"""Extract missing operations from external OpenAPI file."""

import re
import yaml

def extract_operation_ids(file_path):
    """Extract all operationIds from an OpenAPI file."""
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    pattern = r'^\s+operationId:\s+(.+)$'
    matches = re.findall(pattern, content, re.MULTILINE)
    return set(match.strip() for match in matches)

def main():
    external_file = 'ززززززززززززززززززززززOpenAPI.yaml'
    current_file = 'oas/Master_OpenAPI.yaml'
    
    print("Extracting operationIds from external file...")
    external_ops = extract_operation_ids(external_file)
    print(f"Found {len(external_ops)} operations in external file")
    
    print("\nExtracting operationIds from current file...")
    current_ops = extract_operation_ids(current_file)
    print(f"Found {len(current_ops)} operations in current file")
    
    missing_ops = external_ops - current_ops
    print(f"\n=== Missing Operations: {len(missing_ops)} ===")
    
    for op in sorted(missing_ops):
        print(f"  - {op}")
    
    # Save to file
    with open('temp_missing_ops.txt', 'w', encoding='utf-8') as f:
        for op in sorted(missing_ops):
            f.write(f"{op}\n")
    
    print(f"\nSaved missing operations to temp_missing_ops.txt")

if __name__ == '__main__':
    main()

