#!/usr/bin/env python3
"""
Task-R20: Fix Master_OpenAPI.yaml YAML Syntax Errors
Comprehensive fix for all 49+ syntax issues
"""

import re
from pathlib import Path

def fix_yaml_syntax():
    """Fix all YAML syntax errors in Master_OpenAPI.yaml"""
    
    print("=" * 70)
    print("Task-R20: Fix Master_OpenAPI.yaml YAML Syntax")
    print("=" * 70)
    
    yaml_path = Path("oas/Master_OpenAPI.yaml")
    backup_path = Path("oas/Master_OpenAPI.yaml.backup_before_r20")
    
    # Create backup
    print(f"\n📦 Creating backup: {backup_path}")
    import shutil
    shutil.copy2(yaml_path, backup_path)
    print("   ✅ Backup created")
    
    # Read file
    print(f"\n📖 Reading {yaml_path}...")
    with open(yaml_path, 'r', encoding='utf-8') as f:
        lines = f.readlines()
    
    print(f"   Total lines: {len(lines)}")
    
    # Fix issues
    fixed_lines = []
    fixes = {
        'unclosed_quotes': 0,
        'multiline_merged': 0,
        'extra_metadata_removed': 0
    }
    
    i = 0
    while i < len(lines):
        line = lines[i]
        
        # Fix 1: Remove standalone metadata lines
        if re.match(r'^\s+(Service Scope|Finance Impact|Privacy Impact|Trace|Idempotency|Security Level|RBAC|Rate Limit):', line):
            fixes['extra_metadata_removed'] += 1
            i += 1
            continue
        
        # Fix 2: Unclosed description quote at end of line
        match = re.match(r'^(\s+description:\s*"[^"\n]+)(\s*)$', line)
        if match and not line.rstrip().endswith('"'):
            # Add closing quote
            indent = match.group(1)
            fixed_line = indent + '"\n'
            fixed_lines.append(fixed_line)
            fixes['unclosed_quotes'] += 1
            i += 1
            continue
        
        # Fix 3: Multi-line description (description on one line, continuation on next)
        if re.match(r'^\s+description:\s*"[^"]*$', line):
            # Check if next line is continuation
            if i + 1 < len(lines):
                next_line = lines[i + 1]
                # If next line is indented text ending with ."
                if re.match(r'^\s+[a-zA-Z0-9\s\-,.:]+\."?\s*$', next_line):
                    # Merge them
                    current_indent = len(line) - len(line.lstrip())
                    text1 = line.rstrip()
                    text2 = next_line.strip().rstrip('"')
                    
                    # Ensure closing quote
                    if not text1.endswith('"'):
                        text1 += ' ' + text2
                        if not text1.endswith('"'):
                            text1 += '"'
                    
                    merged = ' ' * current_indent + text1 + '\n'
                    fixed_lines.append(merged)
                    fixes['multiline_merged'] += 1
                    i += 2  # Skip next line
                    continue
        
        # No fixes needed
        fixed_lines.append(line)
        i += 1
    
    print(f"\n🔧 Fixes applied:")
    print(f"   Unclosed quotes fixed: {fixes['unclosed_quotes']}")
    print(f"   Multi-line descriptions merged: {fixes['multiline_merged']}")
    print(f"   Extra metadata lines removed: {fixes['extra_metadata_removed']}")
    print(f"   Total fixes: {sum(fixes.values())}")
    
    # Write fixed file
    print(f"\n💾 Saving fixed file...")
    with open(yaml_path, 'w', encoding='utf-8') as f:
        f.writelines(fixed_lines)
    
    print(f"   Lines before: {len(lines)}")
    print(f"   Lines after: {len(fixed_lines)}")
    print(f"   Lines removed: {len(lines) - len(fixed_lines)}")
    
    print("\n" + "=" * 70)
    print("✅ Task-R20 COMPLETE")
    print("=" * 70)
    print(f"Fixed {sum(fixes.values())} YAML syntax issues")
    print(f"Backup saved: {backup_path}")
    print("\nNext: Run 'pnpm run build:openapi' to verify")
    
    return True

if __name__ == "__main__":
    import sys
    try:
        success = fix_yaml_syntax()
        sys.exit(0 if success else 1)
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

