#!/usr/bin/env python3
"""
Task 6.3.4 - Link MainEndpoint (SAFE EXECUTION)
================================================
Goal: Link MainEndpoint for 53 screens with evidence

Safety:
- Only link screens with HIGH or MEDIUM confidence
- Based on trace evidence
- No guessing
- Preserves existing data
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def link_mainendpoint_safely():
    """Link MainEndpoint for screens with evidence"""
    print_section("LINKING MAINENDPOINT (SAFE EXECUTION)")
    
    # Load
    df = pd.read_csv(MASTER_SCREENS, encoding='utf-8-sig', low_memory=False)
    
    # Load analysis results
    analysis_file = REPO_ROOT / "reports/task_6_3_4_mainendpoint_analysis.json"
    with open(analysis_file, 'r', encoding='utf-8') as f:
        analysis = json.load(f)
    
    linkable = analysis['linkable_screens']
    print(f"\n📊 Linkable Screens: {len(linkable)}")
    
    # Link MainEndpoint
    endpoint_col = 'MainEndpoint' if 'MainEndpoint' in df.columns else 'main_endpoint'
    screen_col = 'ScreenId' if 'ScreenId' in df.columns else 'screen_id'
    
    linked_count = 0
    skipped_count = 0
    
    for screen in linkable:
        screen_id = screen['screen_id']
        suggested_endpoint = screen['suggested_endpoint']
        confidence = screen['confidence']
        
        # Find screen in dataframe
        screen_rows = df[df[screen_col] == screen_id]
        
        if len(screen_rows) == 0:
            skipped_count += 1
            continue
        
        idx = screen_rows.index[0]
        
        # Check if already has endpoint
        current_endpoint = df.at[idx, endpoint_col]
        if pd.notna(current_endpoint) and current_endpoint != '':
            skipped_count += 1
            continue
        
        # Link ONLY if MEDIUM or HIGH confidence
        if confidence in ['HIGH', 'MEDIUM']:
            df.at[idx, endpoint_col] = suggested_endpoint
            linked_count += 1
    
    print(f"\n✅ Linking Complete:")
    print(f"   Linked: {linked_count}")
    print(f"   Skipped (already has or low confidence): {skipped_count}")
    
    # Verify
    has_endpoint_after = df[df[endpoint_col].notna() & (df[endpoint_col] != '')]
    print(f"\n📊 Verification:")
    print(f"   Screens with MainEndpoint: {len(has_endpoint_after)} ({len(has_endpoint_after)/len(df)*100:.1f}%)")
    
    # Save
    df.to_csv(MASTER_SCREENS, index=False, encoding='utf-8-sig')
    print(f"\n💾 Saved: {MASTER_SCREENS.relative_to(REPO_ROOT)}")
    
    return {
        'linkable_total': len(linkable),
        'linked': linked_count,
        'skipped': skipped_count,
        'total_with_endpoint': len(has_endpoint_after)
    }


def main():
    """Main execution"""
    print("="*80)
    print("TASK 6.3.4 - LINK MAINENDPOINT")
    print("="*80)
    print("🎯 Goal: Link MainEndpoint for screens with evidence")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    results = link_mainendpoint_safely()
    
    # Summary
    print_section("TASK 6.3.4 SUMMARY")
    
    print(f"\n🎊 SUCCESS!")
    print(f"   Linkable: {results['linkable_total']}")
    print(f"   Linked: {results['linked']}")
    print(f"   Skipped: {results['skipped']}")
    print(f"   Total with Endpoint: {results['total_with_endpoint']}")
    
    improvement = results['total_with_endpoint'] - 1426
    print(f"\n✅ Improvement: +{improvement} screens with MainEndpoint")
    print(f"   Coverage: ~{results['total_with_endpoint']/1635*100:.1f}%")
    
    print(f"\n✅ Next: Task 6.3.5 (screen_type column - already done!)")
    print(f"✅ Next: Task 6.3.6 (Generate screens report)")
    
    print("="*80)


if __name__ == "__main__":
    main()

