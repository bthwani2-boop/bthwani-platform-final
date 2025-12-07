#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
AMN Comprehensive Analysis - Service-by-Service Strategy
=========================================================

Similar to DSH analysis, for AMN (Safe Taxi) service.
"""

import pandas as pd
import sys
import json
from datetime import datetime

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🚕 AMN COMPREHENSIVE ANALYSIS")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# Load files
ops_df = pd.read_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', encoding='utf-8-sig')
screens_df = pd.read_csv('registry/master-ops/Master_SCREENS_CATALOG.csv', encoding='utf-8-sig')
trace_df = pd.read_csv('registry/master-ops/Master_TRACEABILITY.csv', encoding='utf-8-sig')

# Filter AMN
amn_ops = ops_df[ops_df['service_code'] == 'AMN'].copy()
amn_screens = screens_df[screens_df['RelatedService'] == 'AMN'].copy()

print(f"📊 AMN Operations: {len(amn_ops)}")
print(f"📱 AMN Screens: {len(amn_screens)}")
print()

# Surface distribution
print("🎯 Surface distribution:")
surface_dist = amn_ops['surface_id'].value_counts()
for surface, count in surface_dist.items():
    print(f"  • {surface}: {count} operations")
print()

# Missing surfaces
amn_missing_surface = amn_ops[amn_ops['surface_id'].isna()]
print(f"  ⚠️  Missing surface_id: {len(amn_missing_surface)} ({len(amn_missing_surface)/len(amn_ops)*100:.1f}%)")
print()

# Parity
amn_backend_only = amn_ops[(amn_ops['is_from_code'] == 1) & (amn_ops['is_from_openapi'] == 0)]
amn_oas_only = amn_ops[(amn_ops['is_from_openapi'] == 1) & (amn_ops['is_from_code'] == 0)]
amn_matched = amn_ops[(amn_ops['is_from_code'] == 1) & (amn_ops['is_from_openapi'] == 1)]

print("⚖️  Parity:")
print(f"  • Backend-only: {len(amn_backend_only)}")
print(f"  • OAS-only: {len(amn_oas_only)}")
print(f"  • Matched: {len(amn_matched)}")
print(f"  • Parity Ratio: {len(amn_matched)/len(amn_ops)*100:.1f}%")
print()

# Traceability
amn_in_trace = set(trace_df['OperationId'].dropna().astype(str)) & set(amn_ops['op_uid'].astype(str))
amn_orphan = set(amn_ops['op_uid'].astype(str)) - amn_in_trace

print("🔗 Traceability:")
print(f"  • In traces: {len(amn_in_trace)} ({len(amn_in_trace)/len(amn_ops)*100:.1f}%)")
print(f"  • Orphan: {len(amn_orphan)} ({len(amn_orphan)/len(amn_ops)*100:.1f}%)")
print()

# Save results
results = {
    'timestamp': datetime.now().isoformat(),
    'service': 'AMN',
    'total_operations': len(amn_ops),
    'total_screens': len(amn_screens),
    'surface_coverage': (len(amn_ops) - len(amn_missing_surface)) / len(amn_ops) * 100,
    'trace_coverage': len(amn_in_trace) / len(amn_ops) * 100,
    'parity_ratio': len(amn_matched) / len(amn_ops) * 100,
    'gaps': {
        'missing_surfaces': len(amn_missing_surface),
        'backend_only': len(amn_backend_only),
        'orphan_traces': len(amn_orphan),
    }
}

with open('reports/amn_comprehensive_analysis_results.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

print("=" * 80)
print("📊 AMN SUMMARY")
print("=" * 80)
print(f"  • Operations: {len(amn_ops)}")
print(f"  • Surface Coverage: {results['surface_coverage']:.1f}%")
print(f"  • Trace Coverage: {results['trace_coverage']:.1f}%")
print(f"  • Parity Ratio: {results['parity_ratio']:.1f}%")
print()
print(f"💾 Results: reports/amn_comprehensive_analysis_results.json")
print("=" * 80)

