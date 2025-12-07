#!/usr/bin/env python3
"""Fix remaining multiline description issues"""

import re

print("Fixing remaining multiline descriptions...")

with open('oas/Master_OpenAPI.yaml', 'r', encoding='utf-8') as f:
    lines = f.readlines()

fixed_lines = []
i = 0
fixes = 0

while i < len(lines):
    line = lines[i]
    
    # Check if this is a description line
    if 'description:' in line and '"' in line:
        # Check if line doesn't end with closing quote
        if not line.rstrip().endswith('"') and '"' in line:
            # Look for continuation on next line
            if i + 1 < len(lines):
                next_line = lines[i + 1]
                # If next line is just indented text
                if re.match(r'^\s+[a-zA-Z0-9\s\-,.:]+', next_line) and not re.match(r'^\s+\w+:', next_line):
                    # Merge them on same line
                    text1 = line.rstrip()
                    text2 = next_line.strip()
                    
                    # Ensure proper closing
                    merged = text1 + ' ' + text2
                    if not merged.rstrip().endswith('"'):
                        merged = merged.rstrip() + '"'
                    
                    fixed_lines.append(merged + '\n')
                    fixes += 1
                    i += 2
                    continue
    
    fixed_lines.append(line)
    i += 1

print(f"✅ Fixed {fixes} remaining multiline descriptions")

with open('oas/Master_OpenAPI.yaml', 'w', encoding='utf-8') as f:
    f.writelines(fixed_lines)

print(f"Lines: {len(lines)} → {len(fixed_lines)}")

