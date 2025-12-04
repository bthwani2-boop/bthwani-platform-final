#!/usr/bin/env python3
"""Fix unclosed description strings in Master_OpenAPI.yaml"""

import re

print("Fixing unclosed description strings in Master_OpenAPI.yaml...")

with open('oas/Master_OpenAPI.yaml', 'r', encoding='utf-8') as f:
    content = f.read()

# Pattern: description: "text without closing quote at end of line
pattern = r'(description: "[^"\n]+)$'

# Count matches
matches = re.findall(pattern, content, re.MULTILINE)
print(f"Found {len(matches)} unclosed descriptions")

# Fix by adding closing quote
fixed_content = re.sub(pattern, r'\1"', content, flags=re.MULTILINE)

# Write back
with open('oas/Master_OpenAPI.yaml', 'w', encoding='utf-8') as f:
    f.write(fixed_content)

print(f"✅ Fixed {len(matches)} unclosed description strings")

