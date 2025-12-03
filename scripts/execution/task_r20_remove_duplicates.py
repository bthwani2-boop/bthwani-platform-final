#!/usr/bin/env python3
"""Remove duplicate path entries in OpenAPI"""

import re

print("Removing duplicate paths...")

with open('oas/Master_OpenAPI.yaml', 'r', encoding='utf-8') as f:
    lines = f.readlines()

seen_paths = set()
fixed_lines = []
in_duplicate = False
skip_until_next_path = False
removed_blocks = 0

for i, line in enumerate(lines):
    # Check if this is a path definition (starts with "  /api/")
    path_match = re.match(r'^  (/api/[^\s:]+):', line)
    
    if path_match:
        path = path_match.group(1)
        
        if path in seen_paths:
            # This is a duplicate - skip this entire path block
            skip_until_next_path = True
            removed_blocks += 1
            print(f"  Removing duplicate: {path}")
            continue
        else:
            seen_paths.add(path)
            skip_until_next_path = False
    
    # If we're skipping a duplicate block
    if skip_until_next_path:
        # Keep skipping until we hit next path or end of file
        if re.match(r'^  /[^\s:]+:', line) or re.match(r'^[a-z]+:', line):
            # New path or section - stop skipping
            skip_until_next_path = False
            # Process this line normally (don't skip it)
        else:
            # Still in duplicate block - skip
            continue
    
    fixed_lines.append(line)

print(f"✅ Removed {removed_blocks} duplicate path blocks")
print(f"Lines: {len(lines)} → {len(fixed_lines)}")

with open('oas/Master_OpenAPI.yaml', 'w', encoding='utf-8') as f:
    f.writelines(fixed_lines)

