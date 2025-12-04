#!/usr/bin/env python3
"""
Stage A.2 - Execute Screen Improvements
========================================
Goal: Assign SurfaceId and mark screens based on analysis

Tasks:
1. Assign SurfaceId to 48 ACTIVE screens (auto)
2. Mark 1 STATIC screen
3. Generate manual review list for 23 UNKNOWN screens
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def load_data():
    """Load screens and analysis"""
    print_section("LOADING DATA")
    
    screens_file = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
    analysis_file = REPO_ROOT / "reports/stage_a_2_screens_analysis.csv"
    
    screens_df = pd.read_csv(screens_file, encoding='utf-8-sig', low_memory=False)
    analysis_df = pd.read_csv(analysis_file, encoding='utf-8-sig')
    
    print(f"   ✅ Loaded {len(screens_df)} screens")
    print(f"   ✅ Loaded {len(analysis_df)} analysis records")
    
    return screens_df, analysis_df


def assign_surface_ids(screens_df, analysis_df):
    """Assign SurfaceId to ACTIVE screens with known surface"""
    print_section("TASK A.2.1: ASSIGN SURFACEID TO ACTIVE SCREENS")
    
    # Get screens to update
    to_update = analysis_df[
        (analysis_df['Classification'] == 'ACTIVE') & 
        (analysis_df['RecommendedSurface'] != 'UNKNOWN')
    ]
    
    print(f"\n📊 Assigning SurfaceId to {len(to_update)} screens")
    
    updates = 0
    for idx, row in to_update.iterrows():
        screen_id = row['ScreenId']
        recommended_surface = row['RecommendedSurface']
        
        # Find screen in master
        mask = screens_df['ScreenId'] == screen_id
        if mask.any():
            screens_df.loc[mask, 'SurfaceId'] = recommended_surface
            updates += 1
            
            if updates <= 10:  # Show first 10
                print(f"   ✅ {screen_id} → {recommended_surface}")
    
    if updates > 10:
        print(f"   ... and {updates - 10} more")
    
    print(f"\n✅ Updated {updates} screens with SurfaceId")
    
    return screens_df, updates


def mark_static_screens(screens_df, analysis_df):
    """Mark STATIC screens"""
    print_section("TASK A.2.2: MARK STATIC SCREENS")
    
    # Ensure screen_type column exists
    if 'screen_type' not in screens_df.columns:
        screens_df['screen_type'] = ''
    
    # Get static screens
    static_screens = analysis_df[analysis_df['Classification'] == 'STATIC']
    
    print(f"\n📊 Marking {len(static_screens)} screens as STATIC")
    
    updates = 0
    for idx, row in static_screens.iterrows():
        screen_id = row['ScreenId']
        
        # Find screen in master
        mask = screens_df['ScreenId'] == screen_id
        if mask.any():
            screens_df.loc[mask, 'screen_type'] = 'STATIC'
            updates += 1
            print(f"   ✅ {screen_id} → STATIC")
    
    print(f"\n✅ Marked {updates} screens as STATIC")
    
    return screens_df, updates


def generate_manual_review_list(analysis_df):
    """Generate list of screens needing manual review"""
    print_section("TASK A.2.5: MANUAL REVIEW LIST")
    
    # Get unknown screens
    unknown_screens = analysis_df[
        (analysis_df['Classification'] == 'ACTIVE') & 
        (analysis_df['RecommendedSurface'] == 'UNKNOWN')
    ]
    
    print(f"\n📊 {len(unknown_screens)} screens need manual review")
    
    if len(unknown_screens) > 0:
        print("\n📋 Screens needing manual surface assignment:")
        for idx, row in unknown_screens.iterrows():
            print(f"\n   ScreenId: {row['ScreenId']}")
            print(f"   Title: {row['ScreenTitle']}")
            print(f"   Endpoint: {row['MainEndpoint']}")
            print(f"   InTraces: {row['InTraces']}")
            print(f"   Reason: {row['Reason']}")
    
    # Save manual review list
    review_file = REPO_ROOT / "reports/stage_a_2_manual_review.csv"
    unknown_screens.to_csv(review_file, index=False, encoding='utf-8-sig')
    print(f"\n✅ Saved manual review list: {review_file.relative_to(REPO_ROOT)}")
    
    return len(unknown_screens)


def save_updated_screens(screens_df):
    """Save updated screens catalog"""
    print_section("SAVING UPDATED SCREENS CATALOG")
    
    output_file = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
    screens_df.to_csv(output_file, index=False, encoding='utf-8-sig')
    
    print(f"   ✅ Saved: {output_file.relative_to(REPO_ROOT)}")
    
    return True


def calculate_final_metrics(screens_df):
    """Calculate final coverage metrics"""
    print_section("FINAL METRICS")
    
    total_screens = len(screens_df)
    with_surface = len(screens_df[screens_df['SurfaceId'].notna() & (screens_df['SurfaceId'] != '')])
    with_endpoint = len(screens_df[screens_df['MainEndpoint'].notna() & (screens_df['MainEndpoint'] != '')])
    
    surface_pct = (with_surface / total_screens * 100) if total_screens > 0 else 0
    endpoint_pct = (with_endpoint / total_screens * 100) if total_screens > 0 else 0
    
    print(f"\n📊 Screens Catalog:")
    print(f"   Total Screens: {total_screens}")
    print(f"   With SurfaceId: {with_surface} ({surface_pct:.1f}%)")
    print(f"   With MainEndpoint: {with_endpoint} ({endpoint_pct:.1f}%)")
    
    return {
        'total': total_screens,
        'with_surface': with_surface,
        'surface_pct': surface_pct,
        'with_endpoint': with_endpoint,
        'endpoint_pct': endpoint_pct
    }


def main():
    """Main execution"""
    print("="*80)
    print("STAGE A.2 - EXECUTE SCREEN IMPROVEMENTS")
    print("="*80)
    print("🎯 Goal: Assign SurfaceId and mark screens")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Load data
    screens_df, analysis_df = load_data()
    
    # Initial metrics
    initial_surface = len(screens_df[screens_df['SurfaceId'].notna() & (screens_df['SurfaceId'] != '')])
    initial_pct = (initial_surface / len(screens_df) * 100)
    print(f"\n📊 Initial State: {initial_surface}/{len(screens_df)} ({initial_pct:.1f}%)")
    
    # Execute tasks
    screens_df, surface_updates = assign_surface_ids(screens_df, analysis_df)
    screens_df, static_updates = mark_static_screens(screens_df, analysis_df)
    manual_count = generate_manual_review_list(analysis_df)
    
    # Save
    save_updated_screens(screens_df)
    
    # Final metrics
    metrics = calculate_final_metrics(screens_df)
    
    # Summary
    print_section("STAGE A.2 EXECUTION SUMMARY")
    
    print(f"\n✅ Tasks Completed:")
    print(f"   A.2.1: Assigned SurfaceId to {surface_updates} screens")
    print(f"   A.2.2: Marked {static_updates} screens as STATIC")
    print(f"   A.2.5: {manual_count} screens for manual review")
    
    print(f"\n📊 Improvement:")
    print(f"   Before: {initial_pct:.1f}% ({initial_surface}/{len(screens_df)})")
    print(f"   After:  {metrics['surface_pct']:.1f}% ({metrics['with_surface']}/{metrics['total']})")
    print(f"   Gain:   +{metrics['surface_pct'] - initial_pct:.1f}%")
    
    print(f"\n🎯 Status:")
    if metrics['surface_pct'] >= 98:
        print(f"   ✅ EXCELLENT! Target 98%+ achieved!")
    else:
        print(f"   ✅ GOOD! {manual_count} screens need manual review for 98%+")
    
    print("="*80)
    
    return metrics


if __name__ == "__main__":
    metrics = main()

