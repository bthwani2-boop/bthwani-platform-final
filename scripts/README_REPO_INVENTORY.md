# Repository File Inventory System - Quick Start
# نظام جرد ملفات المستودع - دليل سريع

## Setup / الإعداد

Run once to set up automatic updates:

```powershell
pwsh scripts/setup-repo-inventory-hooks.ps1
```

## Generate Inventory Manually / توليد الجرد يدوياً

```bash
# Recommended: Node.js version
node scripts/generate-repo-inventory.js

# Alternative: PowerShell version
pwsh scripts/repo-file-inventory.ps1
```

## Output / المخرجات

The inventory is saved to: `registry/REPO_FILE_INVENTORY.json`

## Automatic Updates / التحديث التلقائي

After setup, the inventory is automatically updated on:
- ✅ Pre-commit (before each commit)
- ✅ Post-commit (after each commit)  
- ✅ Post-merge (after merges)
- ✅ Post-checkout (after checkouts)

## Usage in Scripts / الاستخدام في السكريبتات

```powershell
# Load inventory in PowerShell
$inventory = Get-Content registry/REPO_FILE_INVENTORY.json | ConvertFrom-Json
Write-Host "Total files: $($inventory.metadata.totalFiles)"
```

```javascript
// Load inventory in Node.js
const inventory = require('./registry/REPO_FILE_INVENTORY.json');
console.log(`Total files: ${inventory.metadata.totalFiles}`);
```

## Documentation / التوثيق

See `docs/REPO_FILE_INVENTORY.md` for complete documentation.
