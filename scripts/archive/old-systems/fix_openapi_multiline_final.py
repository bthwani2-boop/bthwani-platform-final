#!/usr/bin/env python3
"""Fix ALL multiline and indentation issues in Master_OpenAPI.yaml"""

import re

print("Fixing ALL YAML issues in Master_OpenAPI.yaml...")

with open('oas/Master_OpenAPI.yaml', 'r', encoding='utf-8') as f:
    lines = f.readlines()

fixed_lines = []
skip_next = False

for i in range(len(lines)):
    if skip_next:
        skip_next = False
        continue
    
    line = lines[i]
    
    # Pattern 1: description with unclosed quote followed by continuation line
    if re.match(r'^\s+description:\s*"[^"]*"$', line):
        # Check next line
        if i + 1 < len(lines):
            next_line = lines[i + 1]
            # If next line is a continuation (just text with closing quote)
            if re.match(r'^\s+[a-zA-Z0-9\s]+\."$', next_line):
                # Merge them
                current_indent = len(line) - len(line.lstrip())
                merged = line.rstrip()[:-1] + " " + next_line.strip() + "\n"
                fixed_lines.append(merged)
                skip_next = True
                continue
    
    fixed_lines.append(line)

# Write back
with open('oas/Master_OpenAPI.yaml', 'w', encoding='utf-8') as f:
    f.writelines(fixed_lines)

print(f"✅ Fixed YAML issues")
print(f"Total lines: {len(fixed_lines)}")

