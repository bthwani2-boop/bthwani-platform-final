# Repository File Inventory System
# نظام جرد ملفات المستودع

## Overview / نظرة عامة

This system maintains a **live, up-to-date inventory** of all files and directories in the repository. The inventory is automatically updated whenever repository changes occur (add, modify, move, or delete operations).

هذا النظام يحافظ على **جرد حي ومحدث** لجميع الملفات والمجلدات في المستودع. يتم تحديث الجرد تلقائياً عند حدوث أي تغييرات في المستودع (إضافة، تعديل، نقل، أو حذف).

## Files / الملفات

### Main Inventory File / ملف الجرد الرئيسي
- **Location:** `registry/REPO_FILE_INVENTORY.json`
- **Format:** JSON
- **Content:** Complete list of all files and directories with metadata

### Scripts / السكريبتات

1. **`scripts/generate-repo-inventory.js`** (Node.js)
   - Primary script for generating the inventory
   - Uses `git ls-files` for accurate file tracking
   - Respects `.gitignore` automatically

2. **`scripts/repo-file-inventory.ps1`** (PowerShell)
   - Alternative PowerShell implementation
   - Can be used if Node.js is not available

3. **`scripts/setup-repo-inventory-hooks.ps1`**
   - Sets up git hooks for automatic updates
   - Run once to configure the system

## Usage / الاستخدام

### Manual Generation / التوليد اليدوي

```bash
# Using Node.js (recommended)
node scripts/generate-repo-inventory.js

# Using PowerShell
pwsh scripts/repo-file-inventory.ps1
```

### Setup Automatic Updates / إعداد التحديث التلقائي

```powershell
# Run once to set up git hooks
pwsh scripts/setup-repo-inventory-hooks.ps1
```

This will configure git hooks to automatically update the inventory on:
- Pre-commit (before each commit)
- Post-commit (after each commit)
- Post-merge (after merges)
- Post-checkout (after checkouts)

## Inventory Structure / بنية الجرد

The inventory JSON file contains:

```json
{
  "metadata": {
    "generated": "2025-01-XX...",
    "repositoryRoot": "...",
    "totalFiles": 1234,
    "totalDirectories": 567,
    "totalSize": 12345678,
    "version": "1.0.0"
  },
  "files": [
    {
      "path": "relative/path/to/file.ext",
      "name": "file.ext",
      "type": "file",
      "size": 1234,
      "extension": "ext",
      "depth": 3,
      "lastModified": "2025-01-XX...",
      "created": "2025-01-XX..."
    }
  ],
  "directories": [
    {
      "path": "relative/path/to/dir",
      "name": "dir",
      "type": "directory",
      "depth": 2,
      "lastModified": "2025-01-XX...",
      "created": "2025-01-XX..."
    }
  ]
}
```

## Integration / التكامل

The inventory file can be used by:
- Analysis tools
- Governance scripts
- Documentation generators
- Repository health checks
- Any tool that needs a complete file listing

## Maintenance / الصيانة

The inventory is automatically maintained through git hooks. If you need to regenerate it manually:

```bash
node scripts/generate-repo-inventory.js
```

The inventory respects `.gitignore` rules automatically through git commands.
