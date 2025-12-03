#!/usr/bin/env python3
"""Remove all continuation lines after descriptions"""

import re

print("Removing continuation lines...")

with open('oas/Master_OpenAPI.yaml', 'r', encoding='utf-8') as f:
    lines = f.readlines()

fixed_lines = []
skip_next = False
removed = 0

for i in range(len(lines)):
    if skip_next:
        skip_next = False
        removed += 1
        continue
    
    line = lines[i]
    
    # If this is a description line
    if re.match(r'^\s+description:', line):
        # Check if next line is a standalone continuation
        if i + 1 < len(lines):
            next_line = lines[i + 1]
            # Pattern: just text with period/quote, no colon (not a new field)
            if re.match(r'^\s+[a-zA-Z0-9\s\-,.:]+[."\)]?\s*$', next_line) and ':' not in next_line:
                # This is a continuation line - skip it
                skip_next = True
    
    fixed_lines.append(line)

print(f"✅ Removed {removed} continuation lines")
print(f"Lines: {len(lines)} → {len(fixed_lines)}")

with open('oas/Master_OpenAPI.yaml', 'w', encoding='utf-8') as f:
    f.writelines(fixed_lines)

