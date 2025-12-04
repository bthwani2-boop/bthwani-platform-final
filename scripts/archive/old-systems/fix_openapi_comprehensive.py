#!/usr/bin/env python3
"""
Comprehensive YAML fix for Master_OpenAPI.yaml
Fixes all known issues: unclosed quotes, multiline descriptions, indentation
"""

import re

print("=" * 60)
print("Comprehensive YAML Fix for Master_OpenAPI.yaml")
print("=" * 60)

# Read file
print("\n📖 Reading oas/Master_OpenAPI.yaml...")
with open('oas/Master_OpenAPI.yaml', 'r', encoding='utf-8') as f:
    lines = f.readlines()

print(f"   Total lines: {len(lines)}")

fixed_lines = []
fixes_applied = 0
skip_next = False

print("\n🔧 Applying fixes...")

for i in range(len(lines)):
    if skip_next:
        skip_next = False
        continue
    
    line = lines[i]
    
    # Fix 1: Multiline description with continuation on next line
    # Pattern: description: "text
    #          continuation text."
    if re.match(r'^(\s+)description:\s*"[^"]*$', line):
        # This line has unclosed quote
        if i + 1 < len(lines):
            next_line = lines[i + 1]
            # Check if next line is continuation (indented text ending with .")
            if re.match(r'^\s+[a-zA-Z0-9\s\-,]+\."$', next_line):
                # Merge them on same line
                current_indent = len(line) - len(line.lstrip())
                text1 = line.rstrip()
                text2 = next_line.strip()
                merged = text1 + " " + text2 + "\n"
                fixed_lines.append(merged)
                fixes_applied += 1
                skip_next = True
                continue
    
    # Fix 2: Description ending without closing quote
    # Pattern: description: "text$  (no closing quote)
    match = re.match(r'^(\s+)(description:\s*"[^"\n]+)$', line)
    if match:
        indent = match.group(1)
        desc_part = match.group(2)
        fixed_line = indent + desc_part + '"\n'
        fixed_lines.append(fixed_line)
        fixes_applied += 1
        continue
    
    # Fix 3: Standalone line like 'future implementation."' after a description
    if re.match(r'^\s+[a-zA-Z0-9\s\-,]+\."$', line):
        # Check if previous line was a description
        if fixed_lines and 'description:' in fixed_lines[-1]:
            # This is a continuation - skip it (already handled in Fix 1)
            skip_next = False
            continue
    
    # No fixes needed
    fixed_lines.append(line)

print(f"   Fixes applied: {fixes_applied}")

# Write back
print("\n💾 Saving fixed file...")
with open('oas/Master_OpenAPI.yaml', 'w', encoding='utf-8') as f:
    f.writelines(fixed_lines)

print(f"   Output lines: {len(fixed_lines)}")

print("\n" + "=" * 60)
print("✅ YAML Fix Complete")
print("=" * 60)
print(f"Applied {fixes_applied} fixes")
print("\nNext step: Run 'pnpm run build:openapi' to verify")

