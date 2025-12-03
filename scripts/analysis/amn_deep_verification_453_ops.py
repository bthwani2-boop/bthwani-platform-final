#!/usr/bin/env python3
"""
AMN Deep Verification - 453 Operations Analysis
================================================
Deep, multi-dimensional analysis to verify if 453 operations 
without /amn/ path are truly AMN or misclassified

ANALYSIS ONLY - NO FILE MODIFICATIONS
"""

import pandas as pd
from pathlib import Path
import json
from collections import Counter, defaultdict
import re

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
OUTPUT_FILE = REPO_ROOT / "reports/amn_verification_453_ops_deep_analysis.json"
SERVICE_CODE = "AMN"


def extract_service_from_path(path):
    """Extract service code from path"""
    if pd.isna(path) or path == '':
        return 'UNKNOWN'
    
    path = str(path).lower()
    
    # Service patterns
    patterns = {
        'AMN': [r'/amn/', r'/api/amn/', r'/taxi/', r'/ride/', r'/captain/', r'/driver/'],
        'DSH': [r'/dsh/', r'/api/dsh/', r'/delivery/', r'/order/', r'/restaurant/', r'/menu/'],
        'KNZ': [r'/knz/', r'/api/knz/', r'/marketplace/', r'/listing/', r'/kanz/'],
        'WLT': [r'/wlt/', r'/api/wlt/', r'/wallet/', r'/ledger/', r'/payment/'],
        'ARB': [r'/arb/', r'/api/arb/', r'/escrow/', r'/booking/'],
        'ESF': [r'/esf/', r'/api/esf/', r'/blood/', r'/donation/'],
        'MRF': [r'/mrf/', r'/api/mrf/', r'/lost/', r'/found/'],
        'SND': [r'/snd/', r'/api/snd/', r'/service/'],
        'KWD': [r'/kwd/', r'/api/kwd/', r'/job/', r'/career/'],
        'FIN': [r'/fin/', r'/api/fin/', r'/finance/', r'/invoice/'],
        'HR': [r'/hr/', r'/api/hr/', r'/employee/', r'/staff/'],
        'WEBAPP': [r'/api/webapp/', r'/webapp/'],
        'AUTH': [r'/auth/', r'/login/', r'/register/', r'/logout/'],
        'PROFILE': [r'/profile/', r'/user/', r'/account/'],
        'NOTIFICATION': [r'/notification/', r'/alert/'],
        'ADMIN': [r'/admin/'],
    }
    
    # Check each service
    for service, service_patterns in patterns.items():
        for pattern in service_patterns:
            if re.search(pattern, path):
                return service
    
    return 'UNKNOWN'


def extract_service_from_op_uid(op_uid):
    """Extract service code from op_uid prefix"""
    if pd.isna(op_uid) or op_uid == '':
        return 'UNKNOWN'
    
    op_uid = str(op_uid)
    
    if ':' in op_uid:
        prefix = op_uid.split(':', 1)[0].upper()
        # Known service codes
        if prefix in ['AMN', 'DSH', 'KNZ', 'WLT', 'ARB', 'ESF', 'MRF', 'SND', 'KWD', 'FIN', 'HR']:
            return prefix
        elif prefix == 'GENERAL':
            return 'GENERAL'
        elif prefix == 'WEBAPP':
            return 'WEBAPP'
    
    return 'UNKNOWN'


def categorize_by_surface(surface_id):
    """Determine likely service from surface_id"""
    if pd.isna(surface_id) or surface_id == '':
        return 'UNKNOWN'
    
    surface_id = str(surface_id).upper()
    
    # Captain-related surfaces usually AMN
    if 'CAPTAIN' in surface_id:
        return 'AMN'
    
    # General surfaces - ambiguous
    if surface_id in ['USER', 'APP-USER']:
        return 'AMBIGUOUS'
    
    return 'AMBIGUOUS'


def analyze_source_file(source_file):
    """Determine service from source file"""
    if pd.isna(source_file) or source_file == '':
        return 'UNKNOWN'
    
    source_file = str(source_file).lower()
    
    # Service-specific folders/files
    if '/srv-amn/' in source_file or 'amn-' in source_file:
        return 'AMN'
    elif '/srv-dsh/' in source_file or 'dsh-' in source_file:
        return 'DSH'
    elif '/srv-knz/' in source_file or 'knz-' in source_file:
        return 'KNZ'
    elif 'app-captain' in source_file:
        return 'AMN'  # Captain app is AMN-focused
    elif 'hub_app_captain' in source_file:
        return 'AMN'
    elif 'hub_app_user' in source_file:
        return 'AMBIGUOUS'
    elif 'master_openapi' in source_file:
        return 'AMBIGUOUS'
    
    return 'UNKNOWN'


def main():
    """Main verification"""
    print("=" * 80)
    print("AMN DEEP VERIFICATION - 453 Operations Analysis")
    print("=" * 80)
    print("Multi-dimensional analysis to determine true service classification")
    print("=" * 80)
    
    # Load data
    print("\n📥 Loading Master_OPERATIONS...")
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    
    # Filter AMN operations
    amn_ops = ops_df[ops_df['service_code'] == SERVICE_CODE].copy()
    print(f"✅ Current AMN operations: {len(amn_ops)}")
    
    # Filter operations without /amn/ in path
    suspect_ops = amn_ops[~amn_ops['path_or_route'].astype(str).str.contains('/amn/', case=False, na=False)].copy()
    print(f"🔍 Operations without /amn/ path: {len(suspect_ops)}")
    
    # Multi-dimensional analysis
    print("\n" + "=" * 80)
    print("🔍 MULTI-DIMENSIONAL ANALYSIS")
    print("=" * 80)
    
    # Dimension 1: Path-based service extraction
    print("\n1️⃣ Analyzing paths...")
    suspect_ops['service_from_path'] = suspect_ops['path_or_route'].apply(extract_service_from_path)
    path_services = suspect_ops['service_from_path'].value_counts().to_dict()
    print(f"   Service distribution from paths:")
    for svc, count in sorted(path_services.items(), key=lambda x: -x[1])[:10]:
        print(f"   - {svc:15} {count:3} operations")
    
    # Dimension 2: op_uid prefix analysis
    print("\n2️⃣ Analyzing op_uid prefixes...")
    suspect_ops['service_from_op_uid'] = suspect_ops['op_uid'].apply(extract_service_from_op_uid)
    op_uid_services = suspect_ops['service_from_op_uid'].value_counts().to_dict()
    print(f"   Service distribution from op_uid:")
    for svc, count in sorted(op_uid_services.items(), key=lambda x: -x[1])[:10]:
        print(f"   - {svc:15} {count:3} operations")
    
    # Dimension 3: Surface analysis
    print("\n3️⃣ Analyzing surfaces...")
    suspect_ops['service_from_surface'] = suspect_ops['surface_id'].apply(categorize_by_surface)
    surface_services = suspect_ops['service_from_surface'].value_counts().to_dict()
    print(f"   Service distribution from surfaces:")
    for svc, count in sorted(surface_services.items(), key=lambda x: -x[1])[:10]:
        print(f"   - {svc:15} {count:3} operations")
    
    # Dimension 4: Source file analysis
    print("\n4️⃣ Analyzing source files...")
    suspect_ops['service_from_source'] = suspect_ops['source_file'].apply(analyze_source_file)
    source_services = suspect_ops['service_from_source'].value_counts().to_dict()
    print(f"   Service distribution from source files:")
    for svc, count in sorted(source_services.items(), key=lambda x: -x[1])[:10]:
        print(f"   - {svc:15} {count:3} operations")
    
    # Dimension 5: Consensus analysis (voting)
    print("\n5️⃣ Building consensus (voting system)...")
    
    def get_consensus(row):
        """Vote-based consensus from all dimensions"""
        votes = []
        
        # Vote from path (weight: 3)
        svc_path = row['service_from_path']
        if svc_path not in ['UNKNOWN', 'AMBIGUOUS']:
            votes.extend([svc_path] * 3)
        
        # Vote from op_uid (weight: 2)
        svc_uid = row['service_from_op_uid']
        if svc_uid not in ['UNKNOWN', 'AMBIGUOUS', 'GENERAL']:
            votes.extend([svc_uid] * 2)
        
        # Vote from source (weight: 2)
        svc_source = row['service_from_source']
        if svc_source not in ['UNKNOWN', 'AMBIGUOUS']:
            votes.extend([svc_source] * 2)
        
        # Vote from surface (weight: 1)
        svc_surface = row['service_from_surface']
        if svc_surface == 'AMN':
            votes.append('AMN')
        
        # Count votes
        if votes:
            vote_counts = Counter(votes)
            winner = vote_counts.most_common(1)[0][0]
            confidence = vote_counts[winner] / len(votes)
            return winner, confidence
        
        return 'UNKNOWN', 0.0
    
    suspect_ops['consensus_service'], suspect_ops['confidence'] = zip(*suspect_ops.apply(get_consensus, axis=1))
    
    # Consensus distribution
    consensus_dist = suspect_ops['consensus_service'].value_counts().to_dict()
    print(f"   Consensus service distribution:")
    for svc, count in sorted(consensus_dist.items(), key=lambda x: -x[1])[:15]:
        print(f"   - {svc:15} {count:3} operations")
    
    # Categorize by confidence
    high_confidence = suspect_ops[suspect_ops['confidence'] >= 0.7]
    medium_confidence = suspect_ops[(suspect_ops['confidence'] >= 0.4) & (suspect_ops['confidence'] < 0.7)]
    low_confidence = suspect_ops[suspect_ops['confidence'] < 0.4]
    
    print(f"\n   Confidence levels:")
    print(f"   - High (≥0.7):      {len(high_confidence):3} operations")
    print(f"   - Medium (0.4-0.7): {len(medium_confidence):3} operations")
    print(f"   - Low (<0.4):       {len(low_confidence):3} operations")
    
    # Final classification
    print("\n6️⃣ Final Classification...")
    
    truly_amn = suspect_ops[suspect_ops['consensus_service'] == 'AMN']
    misclassified = suspect_ops[suspect_ops['consensus_service'] != 'AMN']
    
    print(f"   Truly AMN:        {len(truly_amn):3} operations")
    print(f"   Misclassified:    {len(misclassified):3} operations")
    
    # Break down misclassified by target service
    misclassified_by_service = misclassified['consensus_service'].value_counts().to_dict()
    print(f"\n   Misclassified breakdown:")
    for svc, count in sorted(misclassified_by_service.items(), key=lambda x: -x[1]):
        print(f"   - Should be {svc:12} {count:3} operations")
    
    # Sample analysis
    print("\n" + "=" * 80)
    print("📋 SAMPLE ANALYSIS - First 20 suspect operations:")
    print("=" * 80)
    
    for idx, row in suspect_ops.head(20).iterrows():
        print(f"\nOperation: {row['op_uid']}")
        print(f"  Path:            {row['path_or_route']}")
        print(f"  Surface:         {row['surface_id']}")
        print(f"  Source:          {row['source_file'][:60] if not pd.isna(row['source_file']) else 'N/A'}")
        print(f"  Consensus:       {row['consensus_service']} (confidence: {row['confidence']:.1%})")
        print(f"  Signals:")
        print(f"    - Path says:   {row['service_from_path']}")
        print(f"    - UID says:    {row['service_from_op_uid']}")
        print(f"    - Source says: {row['service_from_source']}")
        print(f"    - Surface says:{row['service_from_surface']}")
    
    # Prepare detailed results
    results = {
        'total_analyzed': len(suspect_ops),
        'truly_amn': len(truly_amn),
        'misclassified': len(misclassified),
        'misclassification_rate': round(len(misclassified) / len(suspect_ops) * 100, 1),
        'confidence_breakdown': {
            'high': len(high_confidence),
            'medium': len(medium_confidence),
            'low': len(low_confidence)
        },
        'consensus_distribution': {k: int(v) for k, v in consensus_dist.items()},
        'misclassified_by_service': {k: int(v) for k, v in misclassified_by_service.items()},
        'truly_amn_list': truly_amn['op_uid'].tolist(),
        'misclassified_operations': []
    }
    
    # Prepare misclassified operations list
    for idx, row in misclassified.iterrows():
        results['misclassified_operations'].append({
            'op_uid': row['op_uid'],
            'path': row['path_or_route'],
            'current_service': SERVICE_CODE,
            'should_be': row['consensus_service'],
            'confidence': round(row['confidence'], 2),
            'surface_id': row['surface_id'],
            'source_file': row['source_file'] if not pd.isna(row['source_file']) else ''
        })
    
    # Save results
    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
    
    # Summary
    print("\n" + "=" * 80)
    print("✅ VERIFICATION ANALYSIS COMPLETE")
    print("=" * 80)
    print(f"\n📊 VERIFICATION RESULTS:")
    print(f"  Total Analyzed:          {len(suspect_ops)}")
    print(f"  Truly AMN:               {len(truly_amn)} ({len(truly_amn)/len(suspect_ops)*100:.1f}%)")
    print(f"  Misclassified:           {len(misclassified)} ({len(misclassified)/len(suspect_ops)*100:.1f}%)")
    print(f"  Misclassification Rate:  {len(misclassified)/len(suspect_ops)*100:.1f}%")
    
    print(f"\n🎯 RECOMMENDATION:")
    if len(misclassified) > len(suspect_ops) * 0.5:
        print(f"   🔴 CRITICAL: {len(misclassified)/len(suspect_ops)*100:.1f}% misclassified!")
        print(f"   Action: Perform complete reclassification (like KNZ)")
    elif len(misclassified) > len(suspect_ops) * 0.2:
        print(f"   ⚠️  SIGNIFICANT: {len(misclassified)/len(suspect_ops)*100:.1f}% misclassified")
        print(f"   Action: Selective reclassification needed")
    else:
        print(f"   ✅ LOW: Only {len(misclassified)/len(suspect_ops)*100:.1f}% misclassified")
        print(f"   Action: Minor cleanup sufficient")
    
    print(f"\n💾 Full report saved: {OUTPUT_FILE}")
    print("\n" + "=" * 80)
    
    return results


if __name__ == "__main__":
    main()

