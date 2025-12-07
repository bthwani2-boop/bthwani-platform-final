#!/usr/bin/env python3
"""
Task 6.3.1 - Screen Classification Analysis
============================================
Goal: Analyze and classify 204 screens without SurfaceId

Classification categories:
- [ACTIVE] - Active screens needing SurfaceId
- [STATIC] - Static/info pages (help, about, landing)
- [LEGACY] - Old/unused screens
- [DESIGN_ONLY] - Design artifacts

Evidence sources:
1. Screen title/name patterns
2. Trace usage
3. Operation linkage
4. Surface patterns
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
OUTPUT_JSON = REPO_ROOT / "reports/task_6_3_1_screen_classification.json"

# SSoT files
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def classify_screen(row, traced_screens):
    """Classify a screen based on patterns and evidence"""
    screen_id = str(row.get('ScreenId', row.get('screen_id', ''))).lower()
    screen_title = str(row.get('ScreenTitle', row.get('screen_title', ''))).lower()
    
    # Check if screen is traced
    is_traced = row.get('ScreenId', row.get('screen_id', '')) in traced_screens
    
    # STATIC patterns
    static_patterns = [
        'help', 'about', 'info', 'landing', 'welcome', 'intro',
        'terms', 'privacy', 'policy', 'faq', 'contact', 'support_info',
        'onboarding', 'tutorial', 'guide'
    ]
    
    if any(pattern in screen_id or pattern in screen_title for pattern in static_patterns):
        return 'STATIC', 'Static/info page pattern'
    
    # DESIGN_ONLY patterns
    design_patterns = [
        'design', 'prototype', 'mockup', 'template', 'sample',
        'example', 'demo', 'test', 'placeholder'
    ]
    
    if any(pattern in screen_id or pattern in screen_title for pattern in design_patterns):
        return 'DESIGN_ONLY', 'Design artifact pattern'
    
    # LEGACY patterns
    legacy_patterns = [
        'old', 'legacy', 'deprecated', 'unused', 'archive'
    ]
    
    if any(pattern in screen_id or pattern in screen_title for pattern in legacy_patterns):
        return 'LEGACY', 'Legacy pattern'
    
    # If traced, likely ACTIVE
    if is_traced:
        return 'ACTIVE', 'Has traces (used in app)'
    
    # Check if has endpoint
    has_endpoint = pd.notna(row.get('MainEndpoint', row.get('main_endpoint', ''))) and \
                   row.get('MainEndpoint', row.get('main_endpoint', '')) != ''
    
    if has_endpoint:
        return 'ACTIVE', 'Has MainEndpoint'
    
    # Default: needs review
    return 'UNKNOWN', 'Needs manual review'


def analyze_screens_without_surface():
    """Analyze screens without SurfaceId"""
    print_section("TASK 6.3.1: SCREEN CLASSIFICATION ANALYSIS")
    
    # Load data
    screens_df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    print(f"\n📊 Total Screens: {len(screens_df)}")
    
    # Get traced screens
    screen_col_trace = 'ScreenId' if 'ScreenId' in trace_df.columns else 'screen_id'
    traced_screens = set(trace_df[screen_col_trace].dropna().unique())
    print(f"📊 Traced Screens: {len(traced_screens)}")
    
    # Filter screens without SurfaceId
    surface_col = 'SurfaceId' if 'SurfaceId' in screens_df.columns else 'surface_id'
    no_surface = screens_df[screens_df[surface_col].isna() | (screens_df[surface_col] == '')].copy()
    
    print(f"\n❌ Screens without SurfaceId: {len(no_surface)}")
    
    if len(no_surface) == 0:
        print("\n✅ All screens have SurfaceId!")
        return {'status': 'COMPLETE', 'no_surface_count': 0}
    
    # Classify each screen
    print(f"\n🔍 Classifying {len(no_surface)} screens...")
    
    classifications = []
    for idx, row in no_surface.iterrows():
        category, reason = classify_screen(row, traced_screens)
        classifications.append({
            'screen_id': row.get('ScreenId', row.get('screen_id', '')),
            'screen_title': row.get('ScreenTitle', row.get('screen_title', '')),
            'category': category,
            'reason': reason,
            'has_endpoint': pd.notna(row.get('MainEndpoint', row.get('main_endpoint', '')))
        })
    
    # Count by category
    class_df = pd.DataFrame(classifications)
    category_counts = class_df['category'].value_counts()
    
    print_section("CLASSIFICATION RESULTS")
    
    print(f"\n📊 Screens by Category:")
    for category, count in category_counts.items():
        print(f"   {category}: {count}")
    
    # Show samples
    for category in category_counts.index:
        cat_screens = class_df[class_df['category'] == category]
        print(f"\n📋 {category} Samples (top 5):")
        for idx, screen in cat_screens.head(5).iterrows():
            print(f"   {screen['screen_id']}")
            print(f"      Title: {screen['screen_title']}")
            print(f"      Reason: {screen['reason']}")
    
    # Results
    results = {
        'timestamp': datetime.now().isoformat(),
        'total_screens': len(screens_df),
        'without_surface': len(no_surface),
        'classifications': classifications,
        'category_counts': category_counts.to_dict(),
        'status': 'ANALYSIS_COMPLETE'
    }
    
    # Save
    with open(OUTPUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2, ensure_ascii=False, default=str)
    
    print(f"\n✅ Saved: {OUTPUT_JSON.relative_to(REPO_ROOT)}")
    
    return results


def main():
    """Main analysis"""
    print("="*80)
    print("TASK 6.3.1 - SCREEN CLASSIFICATION ANALYSIS")
    print("="*80)
    print("🎯 Goal: Classify 204 screens without SurfaceId")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    results = analyze_screens_without_surface()
    
    if results.get('no_surface_count', 0) > 0 or results.get('without_surface', 0) > 0:
        # Summary
        print_section("TASK 6.3.1 SUMMARY")
        
        print(f"\n📊 Classification Complete:")
        print(f"   Screens Analyzed: {results.get('without_surface', 0)}")
        print(f"   Categories: {len(results.get('category_counts', {}))}")
        
        print(f"\n✅ Next Steps:")
        print(f"   1. Review classification")
        print(f"   2. Task 6.3.2: Assign SurfaceId to ACTIVE")
        print(f"   3. Task 6.3.3: Mark STATIC/LEGACY")
    
    print("="*80)


if __name__ == "__main__":
    main()

