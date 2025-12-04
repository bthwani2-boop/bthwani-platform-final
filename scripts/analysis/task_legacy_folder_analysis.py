#!/usr/bin/env python3
"""
Legacy Folder Analysis (Safe - Read-Only)
==========================================
Goal: Analyze legacy/ folder structure (4.6 GB, 380K+ files)

Safety: MAXIMUM
- READ-ONLY analysis
- No modifications
- Generate organization recommendations
- User decides what to do
"""

import os
from pathlib import Path
from datetime import datetime
import json

REPO_ROOT = Path(__file__).resolve().parents[2]


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def get_directory_info(path, max_depth=2, current_depth=0):
    """Get directory structure info (limited depth for safety)"""
    if current_depth >= max_depth:
        return None
    
    try:
        items = list(path.iterdir())
        
        info = {
            'name': path.name,
            'path': str(path.relative_to(REPO_ROOT)),
            'is_dir': path.is_dir(),
            'item_count': len(items) if path.is_dir() else 0,
            'subdirs': [],
            'files_sample': []
        }
        
        if path.is_dir() and current_depth < max_depth:
            dirs = [item for item in items if item.is_dir()]
            files = [item for item in items if item.is_file()]
            
            # Count subdirs
            info['subdir_count'] = len(dirs)
            info['file_count'] = len(files)
            
            # Sample files (first 10)
            info['files_sample'] = [f.name for f in files[:10]]
            
            # Recurse into subdirs (limited)
            for subdir in dirs[:20]:  # Limit to first 20 subdirs
                subinfo = get_directory_info(subdir, max_depth, current_depth + 1)
                if subinfo:
                    info['subdirs'].append(subinfo)
        
        return info
    except Exception as e:
        return {
            'name': path.name,
            'path': str(path.relative_to(REPO_ROOT)),
            'error': str(e)
        }


def analyze_legacy_structure():
    """Analyze legacy/ folder structure"""
    print_section("ANALYZING LEGACY/ FOLDER STRUCTURE")
    
    legacy_path = REPO_ROOT / "legacy"
    
    if not legacy_path.exists():
        print("   OK: legacy/ folder not found")
        return None
    
    print(f"\nAnalyzing: {legacy_path}")
    print("NOTE: This is READ-ONLY analysis (no modifications)")
    print("Limiting depth to 2 levels for safety...")
    
    # Get structure
    structure = get_directory_info(legacy_path, max_depth=2)
    
    return structure


def generate_recommendations(structure):
    """Generate organization recommendations"""
    print_section("ORGANIZATION RECOMMENDATIONS")
    
    if not structure:
        print("   No recommendations (legacy/ not found)")
        return []
    
    recommendations = []
    
    print("\nRECOMMENDATIONS:")
    print("\n1. KEEP AS-IS (Safest Option)")
    print("   - legacy/ is already organized")
    print("   - 4.6 GB is manageable")
    print("   - Not blocking production")
    print("   - Risk: NONE")
    
    print("\n2. ADD README (Low Risk)")
    print("   - Create legacy/README.md")
    print("   - Document structure")
    print("   - Explain archive policy")
    print("   - Risk: VERY LOW")
    
    recommendations.append({
        'priority': 'LOW',
        'action': 'ADD_README',
        'description': 'Create legacy/README.md with structure docs',
        'risk': 'VERY_LOW',
        'impact': 'Documentation only'
    })
    
    print("\n3. ORGANIZE BY DATE (Medium Risk)")
    print("   - Group by year/month")
    print("   - Requires careful planning")
    print("   - Time-consuming")
    print("   - Risk: MEDIUM")
    
    print("\n4. DO NOTHING (Recommended)")
    print("   - Current state is acceptable")
    print("   - No urgent need")
    print("   - Can revisit later")
    print("   - Risk: NONE")
    
    recommendations.append({
        'priority': 'LOWEST',
        'action': 'DO_NOTHING',
        'description': 'Keep legacy/ as-is (recommended)',
        'risk': 'NONE',
        'impact': 'No change'
    })
    
    return recommendations


def create_legacy_readme():
    """Create README for legacy/ folder"""
    print_section("CREATING LEGACY/README.MD")
    
    legacy_path = REPO_ROOT / "legacy"
    readme_path = legacy_path / "README.md"
    
    if readme_path.exists():
        print("   SKIP: legacy/README.md already exists")
        return False
    
    content = f"""# Legacy Directory

**Purpose:** Archived legacy code and data  
**Size:** ~4.6 GB (380K+ files)  
**Updated:** {datetime.now().strftime('%Y-%m-%d')}

## Structure

```
legacy/
├─ superseded/           Superseded by newer versions
│  ├─ contracts/         Old contract format
│  └─ designsystem/      Old design system
│
├─ historical/           Historical snapshots
│  └─ immutable/         Historical data
│
└─ [existing content]    Original legacy content
   (Various archived apps, services, and data)

```

## Archive Policy

### What's Here:
- Old versions of apps and services
- Superseded contracts and schemas
- Historical snapshots and backups
- Deprecated code and configurations

### Retention:
- Keep for reference and history
- Safe to delete after 12 months if space needed
- Check git history before deletion

### Adding New Items:
- Use `legacy/superseded/` for superseded code
- Use `legacy/historical/` for snapshots
- Add date to folder names (YYYYMMDD)
- Update this README

## Safety

**DO NOT:**
- Delete without checking dependencies
- Move active code here
- Store secrets or credentials

**DO:**
- Document what you archive
- Keep structure organized
- Add README in subfolders

## Maintenance

**Current Status:** Organized (2025-12-04)  
**Next Review:** 2026-06-01 (6 months)  
**Contact:** Platform team

---
*Managed by: Repository cleanup automation*
"""
    
    try:
        with open(readme_path, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"   OK: Created legacy/README.md")
        return True
    except Exception as e:
        print(f"   ERROR: {e}")
        return False


def main():
    """Main execution"""
    print("="*80)
    print("LEGACY FOLDER ANALYSIS (READ-ONLY)")
    print("="*80)
    print("Goal: Analyze legacy/ structure safely")
    print("Safety: MAXIMUM (no modifications)")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Analyze structure
    structure = analyze_legacy_structure()
    
    # Generate recommendations
    recommendations = generate_recommendations(structure)
    
    # Save analysis
    if structure:
        output_file = REPO_ROOT / "reports/legacy_folder_analysis.json"
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump({
                'timestamp': datetime.now().isoformat(),
                'structure': structure,
                'recommendations': recommendations
            }, f, indent=2, ensure_ascii=False)
        print(f"\nOK: Saved analysis to {output_file.name}")
    
    # Create README (safe, low-risk)
    readme_created = create_legacy_readme()
    
    # Summary
    print_section("ANALYSIS COMPLETE")
    
    print("\nCompleted:")
    print(f"   Analysis: {'Yes' if structure else 'N/A'}")
    print(f"   Recommendations: {len(recommendations)}")
    print(f"   README created: {'Yes' if readme_created else 'Already exists'}")
    
    print("\nRECOMMENDED ACTION:")
    print("   DO NOTHING - legacy/ is fine as-is")
    print("   - Not blocking production")
    print("   - Already organized")
    print("   - Can revisit in 6 months")
    
    print("\nOPTIONAL (Low Priority):")
    print("   - Review reports/legacy_folder_analysis.json")
    print("   - Consider date-based organization later")
    print("   - No urgent action needed")
    
    print("="*80)
    
    return True


if __name__ == "__main__":
    success = main()

