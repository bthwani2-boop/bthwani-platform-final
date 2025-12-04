#!/usr/bin/env python3
"""
إصلاح YAML بطريقة صحيحة - convert multi-line to single-line
"""

from pathlib import Path

REPO_ROOT = Path.cwd()
openapi_file = REPO_ROOT / "oas/Master_OpenAPI.yaml"

print("\n🔧 Fixing YAML descriptions properly...")

lines = openapi_file.read_text(encoding='utf-8').split('\n')

print(f"✓ Read {len(lines)} lines")

# إصلاح
i = 0
fixed = 0
while i < len(lines):
    line = lines[i]
    
    # إذا كان description: "text
    if 'description: "' in line:
        # التحقق من closing quote
        if line.rstrip().endswith('"'):
            # already OK
            i += 1
            continue
        
        # جمع السطور المتعددة
        full_desc = line.rstrip()
        j = i + 1
        
        # البحث عن السطر التالي
        while j < len(lines):
            next_line = lines[j]
            
            # إذا كان استمرار للـ description
            if next_line.strip() and not ':' in next_line[:40]:
                full_desc += ' ' + next_line.strip()
                j += 1
            else:
                break
        
        # إضافة closing quote
        if not full_desc.rstrip().endswith('"'):
            full_desc += '"'
        
        # استبدال
        lines[i] = full_desc
        
        # حذف السطور الإضافية
        for _ in range(i + 1, j):
            lines.pop(i + 1)
        
        fixed += 1
    
    i += 1

print(f"✓ Fixed {fixed} multi-line descriptions")

# حفظ
openapi_file.write_text('\n'.join(lines), encoding='utf-8')

print(f"✅ Saved: {openapi_file}")

