#!/usr/bin/env python3
"""Remove extra metadata lines that break YAML structure"""

import re

print("Removing extra metadata lines from Master_OpenAPI.yaml...")

with open('oas/Master_OpenAPI.yaml', 'r', encoding='utf-8') as f:
    lines = f.readlines()

fixed_lines = []
skip_count = 0
i = 0

while i < len(lines):
    line = lines[i]
    
    # Check if this is a problematic metadata line
    # Pattern: lines with "Service Scope:", "Finance Impact:", "Privacy Impact:" etc.
    if re.match(r'^\s+(Service Scope|Finance Impact|Privacy Impact|Trace|Idempotency):', line):
        # Skip this line and any blank lines around it
        skip_count += 1
        i += 1
        continue
    
    fixed_lines.append(line)
    i += 1

with open('oas/Master_OpenAPI.yaml', 'w', encoding='utf-8') as f:
    f.writelines(fixed_lines)

print(f"✅ Removed {skip_count} problematic metadata lines")
print(f"   Lines before: {len(lines)}")
print(f"   Lines after: {len(fixed_lines)}")

