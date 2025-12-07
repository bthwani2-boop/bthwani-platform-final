#!/usr/bin/env python3
"""
Task-R07: Clean up duplicate files
Safe to execute: YES (with backup)
Risk: LOW
Estimated time: ~2 minutes
"""

import shutil
import sys
from pathlib import Path
from datetime import datetime

def cleanup_duplicates():
    """Archive/delete duplicate files"""
    
    print("=" * 60)
    print("Task-R07: Clean Up Duplicate Files")
    print("=" * 60)
    
    # Create legacy folder if not exists
    legacy_path = Path("legacy")
    legacy_openapi_path = legacy_path / "openapi"
    legacy_contracts_path = legacy_path / "contracts"
    
    legacy_openapi_path.mkdir(parents=True, exist_ok=True)
    legacy_contracts_path.mkdir(parents=True, exist_ok=True)
    
    print(f"📁 Created legacy folders:")
    print(f"   - {legacy_openapi_path}")
    print(f"   - {legacy_contracts_path}")
    
    # Files to clean up
    duplicates = [
        {
            "file": "contracts/master/Master_OpenAPI.yaml",
            "action": "DELETE",
            "reason": "Duplicate - SSoT is oas/Master_OpenAPI.yaml",
            "backup": False
        },
        {
            "file": "registry/master/Master_OpenAPI.yaml",
            "action": "MOVE_TO_LEGACY",
            "reason": "Historical/raw data - move to legacy",
            "backup": True,
            "target": str(legacy_openapi_path / "Master_OpenAPI_from_registry.yaml")
        }
    ]
    
    cleaned_count = 0
    moved_count = 0
    skipped_count = 0
    
    for item in duplicates:
        file_path = Path(item["file"])
        
        if not file_path.exists():
            print(f"\n⏭️  {file_path}")
            print(f"   Already removed or doesn't exist - SKIP")
            skipped_count += 1
            continue
        
        print(f"\n📄 {file_path}")
        print(f"   Size: {file_path.stat().st_size / 1024:.1f} KB")
        print(f"   Action: {item['action']}")
        print(f"   Reason: {item['reason']}")
        
        if item["action"] == "DELETE":
            # Simple delete (already backed up in registry_backup_execution_20251203)
            file_path.unlink()
            print(f"   ✅ Deleted")
            cleaned_count += 1
            
        elif item["action"] == "MOVE_TO_LEGACY":
            # Move to legacy with backup
            target_path = Path(item["target"])
            
            # Create backup first
            if item.get("backup"):
                backup_name = f"{file_path.name}.backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
                backup_path = file_path.parent / backup_name
                shutil.copy2(file_path, backup_path)
                print(f"   📦 Backup created: {backup_path}")
            
            # Move to legacy
            shutil.move(str(file_path), str(target_path))
            print(f"   ✅ Moved to: {target_path}")
            moved_count += 1
    
    # Clean up old backup folders (optional - only list them)
    print("\n📦 Checking old backup folders...")
    backup_pattern = "registry_backup_*"
    backup_folders = list(Path(".").glob(backup_pattern))
    
    if backup_folders:
        print(f"   Found {len(backup_folders)} backup folders:")
        for folder in sorted(backup_folders):
            # Calculate folder size
            total_size = sum(f.stat().st_size for f in folder.rglob('*') if f.is_file())
            print(f"   - {folder.name} ({total_size / 1024 / 1024:.1f} MB)")
        print(f"   ℹ️  Keeping all backups for safety (manual cleanup if needed)")
    
    print("\n" + "=" * 60)
    print("✅ Task-R07 COMPLETE")
    print("=" * 60)
    print(f"Summary:")
    print(f"  - Deleted: {cleaned_count} files")
    print(f"  - Moved to legacy: {moved_count} files")
    print(f"  - Skipped (not found): {skipped_count} files")
    
    return True

if __name__ == "__main__":
    try:
        success = cleanup_duplicates()
        sys.exit(0 if success else 1)
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

