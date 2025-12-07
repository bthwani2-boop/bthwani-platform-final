#!/usr/bin/env python3
"""
Stage B.2 - Clean Temp Files
=============================
Goal: Remove temporary files from root

Target:
- temp_*.py
- temp_*.txt
- temp_*.csv
- temp_*.json

Safety: Delete only confirmed temp files
"""

import os
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def clean_temp_files():
    """Remove temp files from root"""
    print_section("CLEANING TEMP FILES")
    
    # Find temp files
    temp_patterns = ['temp_*.py', 'temp_*.txt', 'temp_*.csv', 'temp_*.json']
    temp_files = []
    
    for pattern in temp_patterns:
        temp_files.extend(REPO_ROOT.glob(pattern))
    
    # Filter to files only
    temp_files = [f for f in temp_files if f.is_file()]
    
    print(f"\n📊 Found {len(temp_files)} temp files")
    
    if len(temp_files) == 0:
        print("\n✅ No temp files to clean!")
        return 0
    
    # List files
    print(f"\n📋 Temp Files:")
    for f in temp_files:
        print(f"   {f.name}")
    
    # Delete
    deleted = 0
    for temp_file in temp_files:
        try:
            temp_file.unlink()
            deleted += 1
        except Exception as e:
            print(f"⚠️  Error deleting {temp_file.name}: {e}")
    
    print(f"\n✅ Deleted {deleted} temp files")
    
    return deleted


def main():
    """Main execution"""
    print("="*80)
    print("STAGE B.2 - CLEAN TEMP FILES")
    print("="*80)
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    deleted = clean_temp_files()
    
    # Summary
    print_section("STAGE B.2 SUMMARY")
    
    print(f"\n🎊 SUCCESS!")
    print(f"   Temp Files Removed: {deleted}")
    print(f"   Root: Cleaner!")
    
    print("="*80)


if __name__ == "__main__":
    main()

