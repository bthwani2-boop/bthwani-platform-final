#!/usr/bin/env python3
"""
إصلاح جميع description بدون closing quotes في Master_OpenAPI.yaml
"""

import re
from pathlib import Path

REPO_ROOT = Path.cwd()
openapi_file = REPO_ROOT / "oas/Master_OpenAPI.yaml"

print("\n🔧 Fixing Master_OpenAPI.yaml quotes...")

# قراءة الملف
content = openapi_file.read_text(encoding='utf-8')
lines = content.split('\n')

print(f"✓ Read {len(lines)} lines")

# إصلاح كل سطر
fixed_count = 0
for i in range(len(lines)):
    line = lines[i]
    
    # البحث عن description: "text بدون closing quote
    if 'description: "' in line and not line.rstrip().endswith('"'):
        # إضافة closing quote في نهاية السطر
        lines[i] = line.rstrip() + '"'
        fixed_count += 1

print(f"✓ Fixed {fixed_count} lines")

# حفظ الملف
openapi_file.write_text('\n'.join(lines), encoding='utf-8')

print(f"✅ Saved: {openapi_file}")
print(f"✅ All quotes fixed!")

