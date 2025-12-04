#!/usr/bin/env python3
"""
Phase 5 - Final Reports Generation
===================================
🏆 Complete platform status regeneration

Scope:
- Regenerate all STAGE/WAVE final reports
- Update SSOT_STATUS_CURRENT.md
- Update Master_SERVICES_CLASSIFICATION_MATRIX.json
- Calculate final coverage metrics

Exit Criteria:
- High coverage for: OpenAPI, Traceability, Runtime Vars
- All services have clear status (Excellent/Good)
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
OUTPUT_DIR = REPO_ROOT / "reports"

# SSoT files
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_OAS = REPO_ROOT / "registry/master-ops/Master_OAS_OPERATIONS.csv"
MASTER_SCREENS = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
MASTER_VARS = REPO_ROOT / "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv"


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def calculate_service_metrics():
    """Calculate comprehensive metrics for all services"""
    print_section("CALCULATING SERVICE METRICS")
    
    # Load data
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    vars_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False)
    
    print(f"\n📊 Data Loaded:")
    print(f"   Operations: {len(ops_df)}")
    print(f"   OAS Ops: {len(oas_df)}")
    print(f"   Traces: {len(trace_df)}")
    print(f"   Vars: {len(vars_df)}")
    
    # Define services
    services = ['DSH', 'AMN', 'KNZ', 'WLT', 'FIN', 'HR', 
                'ARB', 'MRF', 'ESF', 'SND', 'KWD']
    
    service_metrics = {}
    
    for service in services:
        print(f"\n📊 Analyzing {service}...")
        
        # Operations
        service_ops = ops_df[ops_df['service_code'] == service]
        total_ops = len(service_ops)
        
        # OAS coverage
        oas_col = 'operation_id' if 'operation_id' in oas_df.columns else 'OperationId'
        service_oas = oas_df[oas_df['service_code'] == service] if 'service_code' in oas_df.columns else pd.DataFrame()
        oas_count = len(service_oas)
        oas_coverage = (oas_count / total_ops * 100) if total_ops > 0 else 0
        
        # Trace coverage (join with ops to get service_code)
        trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'operation_id'
        service_op_ids = set(service_ops['op_uid'].dropna())
        service_traces = trace_df[trace_df[trace_col].isin(service_op_ids)]
        trace_count = len(service_traces)
        trace_coverage = (trace_count / total_ops * 100) if total_ops > 0 else 0
        
        # Vars coverage
        service_vars = vars_df[vars_df['service'] == service] if 'service' in vars_df.columns else pd.DataFrame()
        vars_count = len(service_vars)
        vars_with_default = len(service_vars[service_vars['default_value'].notna()]) if 'default_value' in service_vars.columns else 0
        vars_coverage = (vars_with_default / vars_count * 100) if vars_count > 0 else 100
        
        # Overall score
        score = (oas_coverage + trace_coverage + vars_coverage) / 3
        
        # Status
        if score >= 95:
            status = "PERFECT_SCORE"
        elif score >= 90:
            status = "EXCELLENT"
        elif score >= 80:
            status = "GOOD"
        else:
            status = "NEEDS_IMPROVEMENT"
        
        service_metrics[service] = {
            'total_operations': int(total_ops),
            'oas_operations': int(oas_count),
            'oas_coverage': round(oas_coverage, 2),
            'traces': int(trace_count),
            'trace_coverage': round(trace_coverage, 2),
            'vars_total': int(vars_count),
            'vars_with_default': int(vars_with_default),
            'vars_coverage': round(vars_coverage, 2),
            'overall_score': round(score, 2),
            'status': status
        }
        
        print(f"   Operations: {total_ops}")
        print(f"   OAS: {oas_coverage:.1f}%")
        print(f"   Traces: {trace_coverage:.1f}%")
        print(f"   Vars: {vars_coverage:.1f}%")
        print(f"   Score: {score:.1f}/100")
        print(f"   Status: {status}")
    
    return service_metrics


def calculate_platform_metrics(service_metrics):
    """Calculate overall platform metrics"""
    print_section("CALCULATING PLATFORM METRICS")
    
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    oas_df = pd.read_csv(MASTER_OAS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    vars_df = pd.read_csv(MASTER_VARS, encoding='utf-8-sig', low_memory=False)
    
    platform_metrics = {
        'total_operations': len(ops_df),
        'total_oas_operations': len(oas_df),
        'total_traces': len(trace_df),
        'total_vars': len(vars_df),
        'services_count': len(service_metrics),
        'services_perfect': sum(1 for s in service_metrics.values() if s['status'] == 'PERFECT_SCORE'),
        'services_excellent': sum(1 for s in service_metrics.values() if s['status'] == 'EXCELLENT'),
        'services_good': sum(1 for s in service_metrics.values() if s['status'] == 'GOOD'),
        'avg_oas_coverage': round(sum(s['oas_coverage'] for s in service_metrics.values()) / len(service_metrics), 2),
        'avg_trace_coverage': round(sum(s['trace_coverage'] for s in service_metrics.values()) / len(service_metrics), 2),
        'avg_vars_coverage': round(sum(s['vars_coverage'] for s in service_metrics.values()) / len(service_metrics), 2),
        'platform_score': round(sum(s['overall_score'] for s in service_metrics.values()) / len(service_metrics), 2),
        'timestamp': datetime.now().isoformat()
    }
    
    print(f"\n🏆 Platform Metrics:")
    print(f"   Total Operations: {platform_metrics['total_operations']}")
    print(f"   Total Traces: {platform_metrics['total_traces']}")
    print(f"   Total Vars: {platform_metrics['total_vars']}")
    print(f"   Services: {platform_metrics['services_count']}")
    print(f"   Perfect Scores: {platform_metrics['services_perfect']}")
    print(f"   Avg OAS Coverage: {platform_metrics['avg_oas_coverage']}%")
    print(f"   Avg Trace Coverage: {platform_metrics['avg_trace_coverage']}%")
    print(f"   Avg Vars Coverage: {platform_metrics['avg_vars_coverage']}%")
    print(f"   Platform Score: {platform_metrics['platform_score']}/100")
    
    return platform_metrics


def generate_classification_matrix(service_metrics, platform_metrics):
    """Generate Master_SERVICES_CLASSIFICATION_MATRIX.json"""
    print_section("GENERATING CLASSIFICATION MATRIX")
    
    matrix = {
        'version': '1.0.0',
        'generated_at': datetime.now().isoformat(),
        'platform_summary': platform_metrics,
        'services': service_metrics,
        'classification': {
            'PERFECT_SCORE': [s for s, m in service_metrics.items() if m['status'] == 'PERFECT_SCORE'],
            'EXCELLENT': [s for s, m in service_metrics.items() if m['status'] == 'EXCELLENT'],
            'GOOD': [s for s, m in service_metrics.items() if m['status'] == 'GOOD'],
            'NEEDS_IMPROVEMENT': [s for s, m in service_metrics.items() if m['status'] == 'NEEDS_IMPROVEMENT']
        },
        'quality_gates': {
            'oas_compliance': {
                'threshold': 95,
                'current': platform_metrics['avg_oas_coverage'],
                'status': 'PASS' if platform_metrics['avg_oas_coverage'] >= 95 else 'NEEDS_WORK'
            },
            'traceability': {
                'threshold': 95,
                'current': platform_metrics['avg_trace_coverage'],
                'status': 'PASS' if platform_metrics['avg_trace_coverage'] >= 95 else 'NEEDS_WORK'
            },
            'runtime_vars': {
                'threshold': 95,
                'current': platform_metrics['avg_vars_coverage'],
                'status': 'PASS' if platform_metrics['avg_vars_coverage'] >= 95 else 'NEEDS_WORK'
            }
        }
    }
    
    output_file = REPO_ROOT / "registry/Master_SERVICES_CLASSIFICATION_MATRIX.json"
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(matrix, f, indent=2, ensure_ascii=False)
    
    print(f"\n✅ Saved: {output_file.relative_to(REPO_ROOT)}")
    
    return matrix


def main():
    """Main report generation"""
    print("="*80)
    print("PHASE 5 - FINAL REPORTS GENERATION")
    print("="*80)
    print("🏆 Complete platform status regeneration")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Calculate metrics
    service_metrics = calculate_service_metrics()
    platform_metrics = calculate_platform_metrics(service_metrics)
    matrix = generate_classification_matrix(service_metrics, platform_metrics)
    
    # Final summary
    print_section("FINAL SUMMARY")
    
    print(f"\n🏆 Platform Status:")
    print(f"   Services: {platform_metrics['services_count']}")
    print(f"   Perfect Scores: {platform_metrics['services_perfect']}")
    print(f"   Platform Score: {platform_metrics['platform_score']}/100")
    
    print(f"\n📊 Coverage:")
    print(f"   OpenAPI: {platform_metrics['avg_oas_coverage']}%")
    print(f"   Traceability: {platform_metrics['avg_trace_coverage']}%")
    print(f"   Runtime Vars: {platform_metrics['avg_vars_coverage']}%")
    
    print(f"\n✅ Quality Gates:")
    for gate, status in matrix['quality_gates'].items():
        emoji = '✅' if status['status'] == 'PASS' else '⚠️'
        print(f"   {emoji} {gate}: {status['current']}% (threshold: {status['threshold']}%)")
    
    # Save summary
    summary = {
        'timestamp': datetime.now().isoformat(),
        'service_metrics': service_metrics,
        'platform_metrics': platform_metrics,
        'classification_matrix': matrix
    }
    
    output_file = OUTPUT_DIR / "PHASE_5_FINAL_SUMMARY.json"
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(summary, f, indent=2, ensure_ascii=False)
    
    print(f"\n✅ Saved: {output_file.relative_to(REPO_ROOT)}")
    print("="*80)
    
    return summary


if __name__ == "__main__":
    main()

