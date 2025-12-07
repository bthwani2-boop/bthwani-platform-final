#!/usr/bin/env python3
"""
Analyze UNKNOWN Items - Deep Classification
============================================
Goal: Classify 862 UNKNOWN items precisely

Safety: READ-ONLY analysis
"""

import json
from pathlib import Path
from collections import defaultdict

REPO_ROOT = Path(__file__).resolve().parents[2]


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def load_audit():
    """Load exhaustive audit"""
    audit_file = REPO_ROOT / "reports/exhaustive_structural_audit.json"
    
    with open(audit_file, 'r', encoding='utf-8') as f:
        audit = json.load(f)
    
    return audit


def analyze_unknown_by_location(unknown_paths):
    """Analyze UNKNOWN items by location"""
    print_section("ANALYZING UNKNOWN ITEMS BY LOCATION")
    
    by_location = defaultdict(list)
    
    for path in unknown_paths:
        # Get top-level directory
        parts = path.split('/')
        if len(parts) > 0:
            top_dir = parts[0]
            by_location[top_dir].append(path)
    
    print(f"\nUNKNOWN items by location:")
    for location, paths in sorted(by_location.items(), key=lambda x: len(x[1]), reverse=True):
        print(f"   {location}/: {len(paths)} items")
    
    return by_location


def classify_unknown_items(unknown_paths):
    """Classify UNKNOWN items"""
    print_section("CLASSIFYING UNKNOWN ITEMS")
    
    classification = {
        'ROOT_FILES': [],
        'GOVERNANCE': [],
        'INFRA': [],
        'TEST': [],
        'MIGRATION': [],
        'SECURITY': [],
        'SNAPSHOTS': [],
        'OPS': [],
        'PARITY': [],
        'SHARED': [],
        'SRC': [],
        'RELEASE': [],
        'GUARDS': [],
        'TRULY_UNKNOWN': []
    }
    
    for path in unknown_paths:
        path_lower = path.lower()
        
        # Root files
        if '/' not in path:
            classification['ROOT_FILES'].append(path)
        
        # Governance
        elif path.startswith('governance/'):
            classification['GOVERNANCE'].append(path)
        
        # Infrastructure
        elif path.startswith('infra/') or path.startswith('ci/') or path.startswith('docker/'):
            classification['INFRA'].append(path)
        
        # Tests
        elif path.startswith('test/') or path.startswith('tests/'):
            classification['TEST'].append(path)
        
        # Migrations
        elif path.startswith('migrations/'):
            classification['MIGRATION'].append(path)
        
        # Security
        elif path.startswith('security/') or path.startswith('security_headers/'):
            classification['SECURITY'].append(path)
        
        # Snapshots
        elif path.startswith('snapshots/'):
            classification['SNAPSHOTS'].append(path)
        
        # Ops
        elif path.startswith('ops/'):
            classification['OPS'].append(path)
        
        # Parity
        elif path.startswith('parity/'):
            classification['PARITY'].append(path)
        
        # Shared
        elif path.startswith('shared/'):
            classification['SHARED'].append(path)
        
        # Src
        elif path.startswith('src/'):
            classification['SRC'].append(path)
        
        # Release
        elif path.startswith('release/'):
            classification['RELEASE'].append(path)
        
        # Guards
        elif path.startswith('guards/'):
            classification['GUARDS'].append(path)
        
        else:
            classification['TRULY_UNKNOWN'].append(path)
    
    # Print summary
    print(f"\nClassification:")
    for category, paths in classification.items():
        if paths:
            print(f"   {category}: {len(paths)} items")
    
    return classification


def generate_recommendations(classification):
    """Generate recommendations for each category"""
    print_section("RECOMMENDATIONS")
    
    recommendations = {}
    
    # ROOT_FILES
    if classification['ROOT_FILES']:
        print(f"\nROOT_FILES ({len(classification['ROOT_FILES'])}):")
        print(f"   Analysis: Files at root level")
        print(f"   Recommendation: EVALUATE individually")
        print(f"   Risk: MEDIUM (might be config)")
        recommendations['ROOT_FILES'] = 'EVALUATE'
    
    # GOVERNANCE
    if classification['GOVERNANCE']:
        print(f"\nGOVERNANCE ({len(classification['GOVERNANCE'])}):")
        print(f"   Analysis: Governance files")
        print(f"   Recommendation: KEEP (likely important)")
        print(f"   Risk: HIGH (don't move)")
        recommendations['GOVERNANCE'] = 'KEEP'
    
    # INFRA
    if classification['INFRA']:
        print(f"\nINFRA ({len(classification['INFRA'])}):")
        print(f"   Analysis: Infrastructure/CI/Docker")
        print(f"   Recommendation: KEEP (essential)")
        print(f"   Risk: HIGH (don't move)")
        recommendations['INFRA'] = 'KEEP'
    
    # TEST
    if classification['TEST']:
        print(f"\nTEST ({len(classification['TEST'])}):")
        print(f"   Analysis: Test files")
        print(f"   Recommendation: KEEP (testing)")
        print(f"   Risk: MEDIUM")
        recommendations['TEST'] = 'KEEP'
    
    # MIGRATION
    if classification['MIGRATION']:
        print(f"\nMIGRATION ({len(classification['MIGRATION'])}):")
        print(f"   Analysis: Database migrations")
        print(f"   Recommendation: KEEP (critical)")
        print(f"   Risk: VERY HIGH (never move)")
        recommendations['MIGRATION'] = 'KEEP'
    
    # SECURITY
    if classification['SECURITY']:
        print(f"\nSECURITY ({len(classification['SECURITY'])}):")
        print(f"   Analysis: Security configs")
        print(f"   Recommendation: KEEP (essential)")
        print(f"   Risk: VERY HIGH")
        recommendations['SECURITY'] = 'KEEP'
    
    # SNAPSHOTS
    if classification['SNAPSHOTS']:
        print(f"\nSNAPSHOTS ({len(classification['SNAPSHOTS'])}):")
        print(f"   Analysis: Old snapshots")
        print(f"   Recommendation: MOVE to legacy/snapshots/")
        print(f"   Risk: LOW")
        recommendations['SNAPSHOTS'] = 'MOVE'
    
    # OPS
    if classification['OPS']:
        print(f"\nOPS ({len(classification['OPS'])}):")
        print(f"   Analysis: Operations files")
        print(f"   Recommendation: EVALUATE")
        print(f"   Risk: MEDIUM")
        recommendations['OPS'] = 'EVALUATE'
    
    # PARITY
    if classification['PARITY']:
        print(f"\nPARITY ({len(classification['PARITY'])}):")
        print(f"   Analysis: Parity check files")
        print(f"   Recommendation: MOVE to artifacts/derived/")
        print(f"   Risk: LOW")
        recommendations['PARITY'] = 'MOVE'
    
    # SHARED
    if classification['SHARED']:
        print(f"\nSHARED ({len(classification['SHARED'])}):")
        print(f"   Analysis: Shared files")
        print(f"   Recommendation: EVALUATE")
        print(f"   Risk: MEDIUM")
        recommendations['SHARED'] = 'EVALUATE'
    
    # SRC
    if classification['SRC']:
        print(f"\nSRC ({len(classification['SRC'])}):")
        print(f"   Analysis: Source files")
        print(f"   Recommendation: EVALUATE")
        print(f"   Risk: HIGH")
        recommendations['SRC'] = 'EVALUATE'
    
    # RELEASE
    if classification['RELEASE']:
        print(f"\nRELEASE ({len(classification['RELEASE'])}):")
        print(f"   Analysis: Release files")
        print(f"   Recommendation: KEEP")
        print(f"   Risk: MEDIUM")
        recommendations['RELEASE'] = 'KEEP'
    
    # GUARDS
    if classification['GUARDS']:
        print(f"\nGUARDS ({len(classification['GUARDS'])}):")
        print(f"   Analysis: Guard files")
        print(f"   Recommendation: KEEP (likely important)")
        print(f"   Risk: HIGH")
        recommendations['GUARDS'] = 'KEEP'
    
    return recommendations


def main():
    """Main execution"""
    print("="*80)
    print("ANALYZE UNKNOWN ITEMS")
    print("="*80)
    print("Goal: Classify 862 UNKNOWN items")
    print("="*80)
    
    # Load audit
    audit = load_audit()
    
    unknown_paths = audit['classification']['UNKNOWN']['items']
    
    print(f"\nUNKNOWN items: {len(unknown_paths)}")
    
    # Analyze by location
    by_location = analyze_unknown_by_location(unknown_paths)
    
    # Classify
    classification = classify_unknown_items(unknown_paths)
    
    # Generate recommendations
    recommendations = generate_recommendations(classification)
    
    # Summary
    print_section("SUMMARY")
    
    keep_count = sum(len(paths) for cat, paths in classification.items() if recommendations.get(cat) == 'KEEP')
    move_count = sum(len(paths) for cat, paths in classification.items() if recommendations.get(cat) == 'MOVE')
    eval_count = sum(len(paths) for cat, paths in classification.items() if recommendations.get(cat) == 'EVALUATE')
    
    print(f"\nRecommendations:")
    print(f"   KEEP: {keep_count} items (essential)")
    print(f"   MOVE: {move_count} items (safe)")
    print(f"   EVALUATE: {eval_count} items (manual review)")
    
    print(f"\nConclusion:")
    print(f"   Most UNKNOWN items should be KEPT")
    print(f"   They are infrastructure, governance, tests, etc.")
    print(f"   Only {move_count} items safe to move")
    
    # Save
    output_file = REPO_ROOT / "reports/unknown_items_analysis.json"
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump({
            'classification': {k: v for k, v in classification.items() if v},
            'recommendations': recommendations
        }, f, indent=2, ensure_ascii=False)
    
    print(f"\n   Saved: {output_file.name}")
    
    print("="*80)
    
    return classification, recommendations


if __name__ == "__main__":
    classification, recommendations = main()

