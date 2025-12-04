#!/usr/bin/env python3
"""
إصلاح multi-line descriptions في Master_OpenAPI.yaml
"""

import re
from pathlib import Path

REPO_ROOT = Path.cwd()
openapi_file = REPO_ROOT / "oas/Master_OpenAPI.yaml"

print("\n🔧 Fixing Master_OpenAPI.yaml multi-line descriptions...")

content = openapi_file.read_text(encoding='utf-8')
lines = content.split('\n')

print(f"✓ Read {len(lines)} lines")

# إصلاح
i = 0
fixed = 0
while i < len(lines):
    line = lines[i]
    
    # إذا كان description: "text بدون closing quote
    if 'description: "' in line and not line.rstrip().endswith('"'):
        # البحث عن السطر التالي
        if i + 1 < len(lines):
            next_line = lines[i + 1]
            
            # إذا كان السطر التالي continuation (بمسافة أكبر)
            if next_line.strip() and not next_line.strip().startswith('-') and not ':' in next_line[:50]:
                # دمج السطور
                combined = line.rstrip() + ' ' + next_line.strip() + '"'
                lines[i] = combined
                lines.pop(i + 1)  # حذف السطر التالي
                fixed += 1
                continue
            else:
                # إضافة closing quote فقط
                lines[i] = line.rstrip() + '"'
                fixed += 1
    
    i += 1

print(f"✓ Fixed {fixed} descriptions")

# حفظ
openapi_file.write_text('\n'.join(lines), encoding='utf-8')

print(f"✅ Saved: {openapi_file}")

