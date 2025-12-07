#!/usr/bin/env python3
"""
UNKNOWN Operations Complete Analysis - Phase D Batch 4.1
========================================================
🎯 UNKNOWN OPS ZERO CAMPAIGN - Final cleanup

Goal: Zero UNKNOWN operations
Every operation must be:
1. Assigned to known service/vertical
2. Tagged as PLATFORM/AUTH/CONTROLPLANE
3. Moved to legacy/internal with clear reason
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime
import re

# Configuration
REPO_ROOT = Path(__file__).resolve().parents[2]
BATCH_NAME = "Phase D - Batch 4.1 - UNKNOWN OPS Zero"

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"

# Output
OUTPUT_JSON = REPO_ROOT / "reports/unknown_ops_analysis.json"
OUTPUT_CSV = REPO_ROOT / "reports/unknown_ops_classification.csv"


def print_header():
    """Print header"""
    print("="*80)
    print("UNKNOWN OPERATIONS ANALYSIS - PHASE D BATCH 4.1")
    print("="*80)
    print(f"🎯 UNKNOWN OPS ZERO CAMPAIGN - Final cleanup")
    print(f"Batch: {BATCH_NAME}")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)


def load_data():
    """Load data"""
    print("\n📥 Loading SSoT data...")
    
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    
    print(f"✅ Loaded: {len(ops_df)} ops, {len(oas_df)} OAS")
    
    return ops_df, oas_df


def analyze_unknown_operations(ops_df):
    """Analyze all UNKNOWN operations"""
    print("\n" + "="*80)
    print("SECTION 1: UNKNOWN OPERATIONS ANALYSIS")
    print("="*80)
    
    unknown_ops = ops_df[ops_df['service_code'] == 'UNKNOWN'].copy()
    
    print(f"\n📊 Total UNKNOWN Operations: {len(unknown_ops)}")
    print(f"📊 Total Operations: {len(ops_df)}")
    print(f"📊 UNKNOWN Percentage: {len(unknown_ops)/len(ops_df)*100:.2f}%")
    
    if len(unknown_ops) == 0:
        print(f"\n🎊 ZERO UNKNOWN OPERATIONS! Target achieved!")
        return None, unknown_ops
    
    # Analyze by surface
    print(f"\n📊 UNKNOWN by Surface:")
    by_surface = unknown_ops['surface_id'].value_counts()
    for surface, count in list(by_surface.items())[:15]:
        print(f"   {surface}: {count}")
    
    # Analyze by op_uid prefix
    print(f"\n📊 UNKNOWN by op_uid prefix:")
    prefixes = {}
    for op_uid in unknown_ops['op_uid']:
        prefix = str(op_uid).split(':')[0] if ':' in str(op_uid) else 'NO_PREFIX'
        prefixes[prefix] = prefixes.get(prefix, 0) + 1
    
    for prefix, count in sorted(prefixes.items(), key=lambda x: x[1], reverse=True)[:15]:
        print(f"   {prefix}: {count}")
    
    return {
        'total_unknown': len(unknown_ops),
        'by_surface': by_surface.to_dict(),
        'by_prefix': prefixes
    }, unknown_ops


def classify_unknown_operations(unknown_ops):
    """Classify UNKNOWN operations using multiple signals"""
    print("\n" + "="*80)
    print("SECTION 2: CLASSIFICATION STRATEGY")
    print("="*80)
    print("🤖 Using multi-dimensional analysis...\n")
    
    if len(unknown_ops) == 0:
        return []
    
    # Known services
    known_services = ['DSH', 'AMN', 'KNZ', 'ARB', 'ESF', 'MRF', 'SND', 'KWD', 'WLT', 'FIN', 'HR']
    
    classifications = []
    
    for idx, op in unknown_ops.iterrows():
        op_uid = op['op_uid']
        path = str(op['path_or_route']) if pd.notna(op['path_or_route']) else ''
        surface = op['surface_id'] if pd.notna(op['surface_id']) else ''
        
        # Extract signals
        uid_prefix = str(op_uid).split(':')[0] if ':' in str(op_uid) else ''
        path_lower = path.lower()
        
        # Classification logic
        suggested_service = 'UNKNOWN'
        confidence = 'LOW'
        reason = ''
        
        # Signal 1: op_uid prefix matches service
        if uid_prefix in known_services:
            suggested_service = uid_prefix
            confidence = 'HIGH'
            reason = f'op_uid prefix matches service: {uid_prefix}'
        
        # Signal 2: Path contains service indicator
        elif any(svc.lower() in path_lower for svc in known_services):
            for svc in known_services:
                if svc.lower() in path_lower:
                    suggested_service = svc
                    confidence = 'MEDIUM'
                    reason = f'Path contains service: {svc}'
                    break
        
        # Signal 3: Auth/Profile operations
        elif any(kw in path_lower for kw in ['auth', 'login', 'register', 'profile', 'session', 'token']):
            suggested_service = 'CONTROLPLANE'
            confidence = 'MEDIUM'
            reason = 'Auth/Identity operation'
        
        # Signal 4: Admin/Dashboard operations
        elif any(kw in path_lower for kw in ['admin', 'dashboard', '/api/']) or surface.startswith('DASH-'):
            suggested_service = 'CONTROLPLANE'
            confidence = 'MEDIUM'
            reason = 'Admin/Dashboard operation'
        
        # Signal 5: Generic platform operations
        elif any(kw in path_lower for kw in ['health', 'status', 'metrics', 'config']):
            suggested_service = 'PLATFORM'
            confidence = 'MEDIUM'
            reason = 'Platform-level operation'
        
        # Signal 6: Route-based (no clear HTTP path)
        elif 'ROUTE:' in op_uid:
            # Try to infer from route name
            route_name = op_uid.split('ROUTE:')[1] if 'ROUTE:' in op_uid else ''
            if any(svc.lower() in route_name.lower() for svc in known_services):
                for svc in known_services:
                    if svc.lower() in route_name.lower():
                        suggested_service = svc
                        confidence = 'LOW'
                        reason = f'Route name suggests: {svc}'
                        break
            else:
                suggested_service = 'PLATFORM'
                confidence = 'LOW'
                reason = 'Generic route - platform level'
        
        # Signal 7: Check surface
        elif surface in ['APP-USER', 'APP-PARTNER', 'APP-CAPTAIN', 'APP-FIELD']:
            # Mobile app operations - likely CONTROLPLANE or platform
            suggested_service = 'CONTROLPLANE'
            confidence = 'LOW'
            reason = f'Mobile app operation on {surface}'
        
        classifications.append({
            'op_uid': op_uid,
            'current_service': 'UNKNOWN',
            'suggested_service': suggested_service,
            'confidence': confidence,
            'reason': reason,
            'path': path,
            'surface': surface,
            'uid_prefix': uid_prefix
        })
    
    # Stats
    by_suggested = {}
    for c in classifications:
        by_suggested[c['suggested_service']] = by_suggested.get(c['suggested_service'], 0) + 1
    
    print(f"📊 Classification Results:")
    for service, count in sorted(by_suggested.items(), key=lambda x: x[1], reverse=True):
        print(f"   {service}: {count} operations")
    
    print(f"\n📊 By Confidence:")
    by_conf = {'HIGH': 0, 'MEDIUM': 0, 'LOW': 0}
    for c in classifications:
        by_conf[c['confidence']] += 1
    for conf, count in by_conf.items():
        print(f"   {conf}: {count}")
    
    return classifications


def generate_worklist(classifications):
    """Generate worklist for reclassification"""
    print("\n" + "="*80)
    print("SECTION 3: RECLASSIFICATION WORKLIST")
    print("="*80)
    
    if not classifications or len(classifications) == 0:
        print(f"   ✅ No UNKNOWN operations - target achieved!")
        return []
    
    tasks = []
    task_id = 1
    
    # Group by suggested service
    by_service = {}
    for c in classifications:
        service = c['suggested_service']
        if service not in by_service:
            by_service[service] = []
        by_service[service].append(c)
    
    # Create tasks
    for service, ops in sorted(by_service.items(), key=lambda x: len(x[1]), reverse=True):
        high_conf = sum(1 for o in ops if o['confidence'] == 'HIGH')
        med_conf = sum(1 for o in ops if o['confidence'] == 'MEDIUM')
        low_conf = sum(1 for o in ops if o['confidence'] == 'LOW')
        
        # Determine risk
        if high_conf / len(ops) > 0.8:
            risk = 'Low'
            safe = True
        elif (high_conf + med_conf) / len(ops) > 0.7:
            risk = 'Medium'
            safe = True
        else:
            risk = 'High'
            safe = False
        
        tasks.append({
            'id': f'T-UNKNOWN-RECLASSIFY-{task_id:03d}',
            'type': 'RECLASSIFY',
            'risk': risk,
            'target_service': service,
            'operation_count': len(ops),
            'high_confidence': high_conf,
            'medium_confidence': med_conf,
            'low_confidence': low_conf,
            'safe_for_auto': safe,
            'description': f'Reclassify {len(ops)} UNKNOWN ops to {service}'
        })
        task_id += 1
    
    print(f"\n📋 Total Tasks: {len(tasks)}")
    for task in tasks:
        risk_icon = '⚠️' if task['risk'] in ['Medium', 'High'] else '✅'
        print(f"   {risk_icon} {task['id']}: [{task['type']}] {task['risk']} - {task['description']}")
        print(f"      Confidence: H:{task['high_confidence']} M:{task['medium_confidence']} L:{task['low_confidence']}")
    
    return tasks


def main():
    """Main analysis"""
    print_header()
    
    ops_df, oas_df = load_data()
    
    unknown_info, unknown_ops = analyze_unknown_operations(ops_df)
    
    if unknown_info is None:
        # No UNKNOWN operations
        print("\n" + "="*80)
        print("🎊 ZERO UNKNOWN OPERATIONS!")
        print("="*80)
        print("✅ Target achieved - all operations classified!")
        
        results = {
            'batch': BATCH_NAME,
            'timestamp': datetime.now().isoformat(),
            'unknown_count': 0,
            'target_achieved': True,
            'classifications': [],
            'worklist': []
        }
    else:
        classifications = classify_unknown_operations(unknown_ops)
        worklist = generate_worklist(classifications)
        
        # Save classification details
        if len(classifications) > 0:
            class_df = pd.DataFrame(classifications)
            OUTPUT_CSV.parent.mkdir(parents=True, exist_ok=True)
            class_df.to_csv(OUTPUT_CSV, index=False, encoding='utf-8-sig')
            print(f"\n✅ Classification details: {OUTPUT_CSV.relative_to(REPO_ROOT)}")
        
        # Exit criteria
        print("\n" + "="*80)
        print("EXIT CRITERIA VALIDATION")
        print("="*80)
        
        target_achieved = len(unknown_ops) == 0
        print(f"\n✅ Criterion: Zero UNKNOWN Operations")
        print(f"   Current: {len(unknown_ops)}")
        print(f"   Target: 0")
        print(f"   Status: {'PASS ✅' if target_achieved else 'NEEDS WORK'}")
        
        results = {
            'batch': BATCH_NAME,
            'timestamp': datetime.now().isoformat(),
            'unknown_count': len(unknown_ops),
            'target_achieved': target_achieved,
            'analysis': unknown_info,
            'classifications': classifications[:100],  # Limit for JSON size
            'worklist': worklist,
            'exit_criteria': {
                'zero_unknown': target_achieved
            }
        }
    
    # Save
    OUTPUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2, ensure_ascii=False, default=str)
    
    print(f"\n✅ Saved: {OUTPUT_JSON.relative_to(REPO_ROOT)}")
    print("="*80)
    
    return results


if __name__ == "__main__":
    main()

