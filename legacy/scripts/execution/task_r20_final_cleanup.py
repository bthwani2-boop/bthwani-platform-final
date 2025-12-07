#!/usr/bin/env python3
"""Final cleanup - remove all problematic metadata lines after descriptions"""

import re

print("Final YAML cleanup...")

with open('oas/Master_OpenAPI.yaml', 'r', encoding='utf-8') as f:
    lines = f.readlines()

fixed_lines = []
in_bad_section = False
removed = 0

for i, line in enumerate(lines):
    # If we just had a description that ends with quote
    if i > 0 and 'description:' in lines[i-1] and lines[i-1].rstrip().endswith('"'):
        # Check if this line is blank or has weird metadata
        if line.strip() == '' or re.match(r'^\s+(Surface|Guard Tags|Trace|Security|RBAC):', line):
            # Start skipping bad lines
            in_bad_section = True
    
    # If in bad section
    if in_bad_section:
        # Skip blank lines and metadata lines
        if line.strip() == '' or re.match(r'^\s+(Surface|Guard Tags|Trace|Security|RBAC|Finance|Privacy):', line):
            removed += 1
            continue
        # Stop when we hit a real YAML field (with colon at right level)
        elif re.match(r'^\s+(tags|parameters|requestBody|responses|operationId|summary):', line):
            in_bad_section = False
    
    if not in_bad_section:
        fixed_lines.append(line)

print(f"✅ Removed {removed} problematic lines")
print(f"Lines: {len(lines)} → {len(fixed_lines)}")

with open('oas/Master_OpenAPI.yaml', 'w', encoding='utf-8') as f:
    f.writelines(fixed_lines)

