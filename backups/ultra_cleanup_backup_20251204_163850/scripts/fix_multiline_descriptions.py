#!/usr/bin/env python3
"""Fix multi-line description strings in Master_OpenAPI.yaml"""

import re

print("Fixing multi-line descriptions in Master_OpenAPI.yaml...")

with open('oas/Master_OpenAPI.yaml', 'r', encoding='utf-8') as f:
    lines = f.readlines()

fixed_lines = []
in_multiline_desc = False
desc_buffer = ""
desc_indent = 0

for i, line in enumerate(lines):
    # Check if this is a description line
    if re.match(r'^(\s+)description:\s*"', line):
        # Check if it's properly closed on same line
        if line.rstrip().endswith('"'):
            fixed_lines.append(line)
        else:
            # Start of multiline
            in_multiline_desc = True
            desc_buffer = line.rstrip()
            desc_indent = len(line) - len(line.lstrip())
    elif in_multiline_desc:
        # Continuation of multiline description
        stripped = line.strip()
        if stripped.endswith('"'):
            # End of multiline - merge all
            desc_buffer += " " + stripped
            # Write merged line
            fixed_lines.append(" " * desc_indent + desc_buffer.strip() + "\n")
            in_multiline_desc = False
            desc_buffer = ""
        else:
            # Continue collecting
            desc_buffer += " " + stripped
    else:
        fixed_lines.append(line)

# Write back
with open('oas/Master_OpenAPI.yaml', 'w', encoding='utf-8') as f:
    f.writelines(fixed_lines)

print(f"✅ Fixed multi-line descriptions")
print(f"Total lines: {len(fixed_lines)}")

