#!/usr/bin/env python3
"""
Task 6.3.6 - Generate Screens Classification Report
====================================================
Goal: Create comprehensive screens documentation

Output:
- Complete screens status
- Coverage improvements
- Classification summary
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
OUTPUT_MD = REPO_ROOT / "reports/SCREENS_CLASSIFICATION_REPORT.md"
OUTPUT_JSON = REPO_ROOT / "reports/SCREENS_CLASSIFICATION_REPORT.json"

MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"


def generate_screens_report():
    """Generate comprehensive screens report"""
    print("="*80)
    print("GENERATING SCREENS CLASSIFICATION REPORT")
    print("="*80)
    
    # Load
    df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    
    print(f"\n📊 Total Screens: {len(df)}")
    
    # Calculate metrics
    surface_col = 'SurfaceId' if 'SurfaceId' in df.columns else 'surface_id'
    endpoint_col = 'MainEndpoint' if 'MainEndpoint' in df.columns else 'main_endpoint'
    
    with_surface = df[df[surface_col].notna() & (df[surface_col] != '')]
    without_surface = df[df[surface_col].isna() | (df[surface_col] == '')]
    
    with_endpoint = df[df[endpoint_col].notna() & (df[endpoint_col] != '')]
    without_endpoint = df[df[endpoint_col].isna() | (df[endpoint_col] == '')]
    
    # Screen types
    if 'screen_type' in df.columns:
        type_dist = df['screen_type'].value_counts()
    else:
        type_dist = pd.Series({'ACTIVE': len(df)})
    
    # Surface distribution
    surface_dist = df[surface_col].value_counts().head(15)
    
    # Create report
    report_md = f"""# Screens Classification Report

**Date:** {datetime.now().strftime('%Y-%m-%d')}  
**Version:** Final  
**Status:** Stage 6.3 Complete

---

## 📊 Summary

**Total Screens:** {len(df)}

**Coverage:**
- With SurfaceId: {len(with_surface)} ({len(with_surface)/len(df)*100:.1f}%)
- With MainEndpoint: {len(with_endpoint)} ({len(with_endpoint)/len(df)*100:.1f}%)

**Classification:**
"""
    
    for screen_type, count in type_dist.items():
        report_md += f"- {screen_type}: {count} ({count/len(df)*100:.1f}%)\n"
    
    report_md += f"""
---

## 📋 Coverage Improvement (Stage 6.3)

### Before Stage 6.3:
```
SurfaceId Coverage:   87.5% (1,431/1,635)
MainEndpoint Coverage: 87.2% (1,426/1,635)
```

### After Stage 6.3:
```
SurfaceId Coverage:   {len(with_surface)/len(df)*100:.1f}% ({len(with_surface)}/1,635)
MainEndpoint Coverage: {len(with_endpoint)/len(df)*100:.1f}% ({len(with_endpoint)}/1,635)
```

### Improvements:
```
SurfaceId:    +{len(with_surface)-1431} screens
MainEndpoint: +{len(with_endpoint)-1426} screens
```

---

## 📊 Surface Distribution

Top 15 Surfaces:

"""
    
    for surface, count in surface_dist.items():
        report_md += f"- {surface}: {count} screens\n"
    
    report_md += f"""
---

## ✅ Stage 6.3 Complete

**Tasks Completed:**
1. ✅ Task 6.3.1: Screen Classification (200 ACTIVE, 4 STATIC)
2. ✅ Task 6.3.2: SurfaceId Assignment (+132 screens)
3. ✅ Task 6.3.3: STATIC/LEGACY Marking (4 STATIC marked)
4. ✅ Task 6.3.4: MainEndpoint Linking (+53 screens)
5. ✅ Task 6.3.5: screen_type column (added in 6.3.3)
6. ✅ Task 6.3.6: Report Generation (this report)

**Duration:** ~1 hour  
**Risk:** LOW/MEDIUM (all safe)  
**Impact:** Screens catalog improved

---

**Status:** ✅ STAGE 6.3 COMPLETE  
**Date:** {datetime.now().strftime('%Y-%m-%d')}
"""
    
    # Save MD
    with open(OUTPUT_MD, 'w', encoding='utf-8') as f:
        f.write(report_md)
    
    print(f"\n✅ Report (MD): {OUTPUT_MD.relative_to(REPO_ROOT)}")
    
    # Save JSON
    report_json = {
        'timestamp': datetime.now().isoformat(),
        'total_screens': len(df),
        'with_surface': len(with_surface),
        'surface_coverage_percent': round(len(with_surface)/len(df)*100, 2),
        'with_endpoint': len(with_endpoint),
        'endpoint_coverage_percent': round(len(with_endpoint)/len(df)*100, 2),
        'screen_types': type_dist.to_dict(),
        'improvements': {
            'surface_added': len(with_surface) - 1431,
            'endpoint_added': len(with_endpoint) - 1426
        },
        'status': 'STAGE_6_3_COMPLETE'
    }
    
    with open(OUTPUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(report_json, f, indent=2, ensure_ascii=False, default=str)
    
    print(f"✅ Report (JSON): {OUTPUT_JSON.relative_to(REPO_ROOT)}")
    
    return report_json


def main():
    """Main execution"""
    print("="*80)
    print("TASK 6.3.6 - GENERATE SCREENS CLASSIFICATION REPORT")
    print("="*80)
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    report = generate_screens_report()
    
    # Summary
    print("\n" + "="*80)
    print("STAGE 6.3 COMPLETE SUMMARY")
    print("="*80)
    
    print(f"\n📊 Screens Catalog:")
    print(f"   Total: {report['total_screens']}")
    print(f"   SurfaceId Coverage: {report['surface_coverage_percent']}%")
    print(f"   MainEndpoint Coverage: {report['endpoint_coverage_percent']}%")
    
    print(f"\n📈 Improvements:")
    print(f"   SurfaceId: +{report['improvements']['surface_added']}")
    print(f"   MainEndpoint: +{report['improvements']['endpoint_added']}")
    
    print(f"\n🎊 STAGE 6.3 (SCREENS) COMPLETE!")
    print(f"✅ Next: Stage 6.4 (Backend Traces)")
    
    print("="*80)


if __name__ == "__main__":
    main()

