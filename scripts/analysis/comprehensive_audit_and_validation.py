#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Comprehensive Audit & Validation - 100% Accuracy Check
=======================================================

Deep audit for:
- Duplicates (ازدواجية)
- Gaps (نقص)
- Errors (أخطاء)
- Inconsistencies (عدم اتساق)
- Data quality issues (مشاكل جودة البيانات)

Across ALL Master files and services.
"""

import pandas as pd
import json
import sys
from datetime import datetime
from collections import defaultdict, Counter

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🔍 COMPREHENSIVE AUDIT & VALIDATION - 100% ACCURACY CHECK")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# Load all Master files
print("📂 Loading all Master files...")
ops_df = pd.read_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', encoding='utf-8-sig')
screens_df = pd.read_csv('registry/master-ops/Master_SCREENS_CATALOG.csv', encoding='utf-8-sig')
trace_df = pd.read_csv('registry/master-ops/Master_TRACEABILITY.csv', encoding='utf-8-sig')
oas_df = pd.read_csv('registry/master-ops/Master_OAS_OPERATIONS.csv', encoding='utf-8-sig')
vars_df = pd.read_csv('registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv', encoding='utf-8-sig')

print(f"  ✅ Operations: {len(ops_df)}")
print(f"  ✅ Screens: {len(screens_df)}")
print(f"  ✅ Traces: {len(trace_df)}")
print(f"  ✅ OAS Ops: {len(oas_df)}")
print(f"  ✅ Runtime Vars: {len(vars_df)}")
print()

issues_found = {
    'duplicates': [],
    'gaps': [],
    'errors': [],
    'inconsistencies': [],
}

# ============================================================================
# CHECK 1: Duplicate op_uid
# ============================================================================

print("🔍 [CHECK 1/15] Duplicate op_uid in Master_OPERATIONS...")
print("-" * 80)

dup_op_uid = ops_df[ops_df.duplicated(subset=['op_uid'], keep=False)]

if len(dup_op_uid) > 0:
    print(f"  ⚠️  Found {len(dup_op_uid)} duplicate op_uid entries!")
    
    # Get unique duplicated keys
    dup_keys = dup_op_uid['op_uid'].unique()
    print(f"  • Unique duplicated keys: {len(dup_keys)}")
    
    # Show sample
    print(f"  Sample (first 10):")
    for key in dup_keys[:10]:
        count = len(ops_df[ops_df['op_uid'] == key])
        print(f"    • {key}: {count} occurrences")
    
    issues_found['duplicates'].append({
        'type': 'DUP_OP_UID',
        'count': len(dup_op_uid),
        'unique_keys': len(dup_keys),
        'file': 'Master_OPERATIONS_UNIVERSE_normalized.csv',
        'severity': 'HIGH',
        'sample': dup_keys[:20].tolist(),
    })
else:
    print(f"  ✅ No duplicate op_uid found")

print()

# ============================================================================
# CHECK 2: Duplicate screen_id
# ============================================================================

print("🔍 [CHECK 2/15] Duplicate ScreenId in Master_SCREENS...")
print("-" * 80)

dup_screen_id = screens_df[screens_df.duplicated(subset=['ScreenId'], keep=False)]

if len(dup_screen_id) > 0:
    print(f"  ⚠️  Found {len(dup_screen_id)} duplicate ScreenId entries!")
    
    dup_keys = dup_screen_id['ScreenId'].unique()
    print(f"  • Unique duplicated keys: {len(dup_keys)}")
    print(f"  Sample (first 10):")
    for key in dup_keys[:10]:
        count = len(screens_df[screens_df['ScreenId'] == key])
        surfaces = screens_df[screens_df['ScreenId'] == key]['SurfaceId'].unique()
        print(f"    • {key}: {count} occurrences, surfaces: {list(surfaces)}")
    
    issues_found['duplicates'].append({
        'type': 'DUP_SCREEN_ID',
        'count': len(dup_screen_id),
        'unique_keys': len(dup_keys),
        'file': 'Master_SCREENS_CATALOG.csv',
        'severity': 'HIGH',
        'sample': dup_keys[:20].tolist(),
    })
else:
    print(f"  ✅ No duplicate ScreenId found")

print()

# ============================================================================
# CHECK 3: Duplicate runtime var keys
# ============================================================================

print("🔍 [CHECK 3/15] Duplicate keys in Master_RUNTIME_VARS...")
print("-" * 80)

dup_var_key = vars_df[vars_df.duplicated(subset=['key'], keep=False)]

if len(dup_var_key) > 0:
    print(f"  ⚠️  Found {len(dup_var_key)} duplicate var keys!")
    
    dup_keys = dup_var_key['key'].unique()
    print(f"  • Unique duplicated keys: {len(dup_keys)}")
    print(f"  Sample: {list(dup_keys[:10])}")
    
    issues_found['duplicates'].append({
        'type': 'DUP_VAR_KEY',
        'count': len(dup_var_key),
        'unique_keys': len(dup_keys),
        'file': 'Master_RUNTIME_VARS_CATALOG.csv',
        'severity': 'MEDIUM',
        'sample': dup_keys[:20].tolist(),
    })
else:
    print(f"  ✅ No duplicate var keys found")

print()

# ============================================================================
# CHECK 4: Duplicate traces (same operation+screen+surface)
# ============================================================================

print("🔍 [CHECK 4/15] Duplicate traces in Master_TRACEABILITY...")
print("-" * 80)

# Create composite key for traces
trace_df_check = trace_df.copy()
trace_df_check['trace_key'] = (
    trace_df_check['OperationId'].astype(str) + '___' +
    trace_df_check['ScreenId'].astype(str) + '___' +
    trace_df_check['Surface'].astype(str)
)

dup_traces = trace_df_check[trace_df_check.duplicated(subset=['trace_key'], keep=False)]
dup_traces = dup_traces[dup_traces['trace_key'] != 'nan___nan___nan']  # Exclude all-empty rows

if len(dup_traces) > 0:
    print(f"  ⚠️  Found {len(dup_traces)} duplicate trace entries!")
    
    dup_keys = dup_traces['trace_key'].unique()
    print(f"  • Unique duplicated combinations: {len(dup_keys)}")
    print(f"  Sample (first 5):")
    for key in dup_keys[:5]:
        count = len(trace_df_check[trace_df_check['trace_key'] == key])
        print(f"    • {key[:60]}...: {count} occurrences")
    
    issues_found['duplicates'].append({
        'type': 'DUP_TRACE',
        'count': len(dup_traces),
        'unique_combinations': len(dup_keys),
        'file': 'Master_TRACEABILITY.csv',
        'severity': 'MEDIUM',
    })
else:
    print(f"  ✅ No duplicate traces found")

print()

# ============================================================================
# CHECK 5: Operations with same path+method but different keys
# ============================================================================

print("🔍 [CHECK 5/15] Same path+method, different operation keys...")
print("-" * 80)

# Group by path + method
ops_with_both = ops_df[ops_df['http_method'].notna() & ops_df['path_or_route'].notna()].copy()
ops_with_both['path_method_key'] = (
    ops_with_both['http_method'].astype(str) + ':::' +
    ops_with_both['path_or_route'].astype(str)
)

path_method_groups = ops_with_both.groupby('path_method_key')['op_uid'].apply(list)
multi_key_paths = path_method_groups[path_method_groups.apply(len) > 1]

if len(multi_key_paths) > 0:
    print(f"  ⚠️  Found {len(multi_key_paths)} path+method combinations with multiple op_uids")
    print(f"  Sample (first 10):")
    for path_method, op_uids in list(multi_key_paths.items())[:10]:
        method, path = path_method.split(':::', 1)
        services = ops_with_both[ops_with_both['path_method_key'] == path_method]['service_code'].unique()
        surfaces = ops_with_both[ops_with_both['path_method_key'] == path_method]['surface_id'].unique()
        print(f"    • {method:<6} {path[:50]:<50}")
        print(f"      Keys: {len(op_uids)} | Services: {list(services)} | Surfaces: {list(surfaces)[:3]}")
    
    # Analyze if they're valid (multi-service or multi-surface)
    valid_multi = 0
    invalid_multi = 0
    
    for path_method, op_uids in multi_key_paths.items():
        ops_group = ops_with_both[ops_with_both['path_method_key'] == path_method]
        services = ops_group['service_code'].nunique()
        surfaces = ops_group['surface_id'].nunique()
        
        if services > 1 or surfaces > 1:
            valid_multi += 1  # Different services or surfaces - OK
        else:
            invalid_multi += 1  # Same service and surface - real duplicate!
    
    print()
    print(f"  Analysis:")
    print(f"    • Valid (multi-service/surface): {valid_multi}")
    print(f"    • Invalid (real duplicates): {invalid_multi}")
    
    if invalid_multi > 0:
        issues_found['duplicates'].append({
            'type': 'DUP_PATH_METHOD_SAME_SERVICE',
            'count': invalid_multi,
            'file': 'Master_OPERATIONS_UNIVERSE_normalized.csv',
            'severity': 'HIGH',
        })
    
    if valid_multi > 0:
        issues_found['inconsistencies'].append({
            'type': 'MULTI_SERVICE_SAME_PATH',
            'count': valid_multi,
            'note': 'Same path+method used by multiple services (may be intentional)',
            'severity': 'LOW',
        })
else:
    print(f"  ✅ No duplicate path+method combinations found")

print()

# ============================================================================
# CHECK 6: Operations referencing non-existent screens
# ============================================================================

print("🔍 [CHECK 6/15] Operations referencing non-existent screens...")
print("-" * 80)

# Get all unique ScreenIds from operations
ops_screens = set(ops_df['screen_id'].dropna().astype(str)) if 'screen_id' in ops_df.columns else set()

# Get all ScreenIds from catalog
catalog_screens = set(screens_df['ScreenId'].astype(str))

# Screens referenced but not in catalog
missing_screens = ops_screens - catalog_screens

if len(missing_screens) > 0:
    print(f"  ⚠️  Found {len(missing_screens)} screens referenced but not in catalog")
    print(f"  Sample: {list(missing_screens)[:10]}")
    
    issues_found['gaps'].append({
        'type': 'SCREEN_REFERENCED_NOT_IN_CATALOG',
        'count': len(missing_screens),
        'sample': list(missing_screens)[:50],
        'severity': 'MEDIUM',
    })
else:
    print(f"  ✅ All referenced screens exist in catalog")

print()

# ============================================================================
# CHECK 7: Traces with non-existent operations
# ============================================================================

print("🔍 [CHECK 7/15] Traces with non-existent operations...")
print("-" * 80)

trace_ops = set(trace_df['OperationId'].dropna().astype(str))
catalog_ops = set(ops_df['op_uid'].astype(str))

orphan_trace_ops = trace_ops - catalog_ops

if len(orphan_trace_ops) > 0:
    print(f"  ⚠️  Found {len(orphan_trace_ops)} operations in traces but not in catalog")
    print(f"  Sample: {list(orphan_trace_ops)[:10]}")
    
    issues_found['gaps'].append({
        'type': 'TRACE_OPS_NOT_IN_CATALOG',
        'count': len(orphan_trace_ops),
        'sample': list(orphan_trace_ops)[:50],
        'severity': 'HIGH',
    })
else:
    print(f"  ✅ All trace operations exist in catalog")

print()

# ============================================================================
# CHECK 8: Traces with non-existent screens
# ============================================================================

print("🔍 [CHECK 8/15] Traces with non-existent screens...")
print("-" * 80)

trace_screens = set(trace_df['ScreenId'].dropna().astype(str))
orphan_trace_screens = trace_screens - catalog_screens

if len(orphan_trace_screens) > 0:
    print(f"  ⚠️  Found {len(orphan_trace_screens)} screens in traces but not in catalog")
    print(f"  Sample: {list(orphan_trace_screens)[:10]}")
    
    issues_found['gaps'].append({
        'type': 'TRACE_SCREENS_NOT_IN_CATALOG',
        'count': len(orphan_trace_screens),
        'sample': list(orphan_trace_screens)[:50],
        'severity': 'HIGH',
    })
else:
    print(f"  ✅ All trace screens exist in catalog")

print()

# ============================================================================
# CHECK 9: Surface format inconsistencies
# ============================================================================

print("🔍 [CHECK 9/15] Surface format inconsistencies...")
print("-" * 80)

# Check operations
ops_surface_formats = ops_df['surface_id'].dropna().unique()
inconsistent_ops_surfaces = [s for s in ops_surface_formats if 
                            (s.islower() or '_' in s or (not s.isupper() and '-' not in s))]

print(f"  Operations surface_id formats:")
print(f"    • Total unique: {len(ops_surface_formats)}")
print(f"    • Inconsistent: {len(inconsistent_ops_surfaces)}")

if len(inconsistent_ops_surfaces) > 0:
    print(f"    Sample: {inconsistent_ops_surfaces[:10]}")
    
    issues_found['inconsistencies'].append({
        'type': 'OPS_SURFACE_FORMAT',
        'count': len(inconsistent_ops_surfaces),
        'sample': inconsistent_ops_surfaces[:20],
        'severity': 'MEDIUM',
    })

# Check screens
screens_surface_formats = screens_df['SurfaceId'].dropna().unique()
inconsistent_screen_surfaces = [s for s in screens_surface_formats if 
                               (s.islower() or '_' in s)]

print(f"  Screens SurfaceId formats:")
print(f"    • Total unique: {len(screens_surface_formats)}")
print(f"    • Inconsistent: {len(inconsistent_screen_surfaces)}")

if len(inconsistent_screen_surfaces) > 0:
    print(f"    Sample: {inconsistent_screen_surfaces[:10]}")
    
    issues_found['inconsistencies'].append({
        'type': 'SCREENS_SURFACE_FORMAT',
        'count': len(inconsistent_screen_surfaces),
        'sample': inconsistent_screen_surfaces[:20],
        'severity': 'MEDIUM',
    })

print()

# ============================================================================
# CHECK 10: Empty critical fields
# ============================================================================

print("🔍 [CHECK 10/15] Empty critical fields...")
print("-" * 80)

# Operations
ops_empty = {
    'op_uid': ops_df['op_uid'].isna().sum(),
    'service_code': ops_df['service_code'].isna().sum(),
    'http_method': ops_df['http_method'].isna().sum(),
    'path_or_route': ops_df['path_or_route'].isna().sum(),
    'surface_id': ops_df['surface_id'].isna().sum(),
}

print("  Operations:")
for field, count in ops_empty.items():
    status = "✅" if count == 0 else "⚠️ "
    print(f"    {status} {field}: {count} empty ({count/len(ops_df)*100:.1f}%)")
    
    if count > 0 and field in ['op_uid', 'service_code']:
        issues_found['errors'].append({
            'type': f'EMPTY_{field.upper()}',
            'count': count,
            'file': 'Master_OPERATIONS',
            'severity': 'CRITICAL',
        })

print()

# Screens
screens_empty = {
    'ScreenId': screens_df['ScreenId'].isna().sum(),
    'SurfaceId': screens_df['SurfaceId'].isna().sum(),
    'RelatedService': screens_df['RelatedService'].isna().sum(),
    'Role': screens_df['Role'].isna().sum(),
}

print("  Screens:")
for field, count in screens_empty.items():
    status = "✅" if count == 0 else "⚠️ "
    print(f"    {status} {field}: {count} empty ({count/len(screens_df)*100:.1f}%)")
    
    if count > 0 and field == 'ScreenId':
        issues_found['errors'].append({
            'type': 'EMPTY_SCREEN_ID',
            'count': count,
            'file': 'Master_SCREENS',
            'severity': 'CRITICAL',
        })

print()

# ============================================================================
# CHECK 11: Service code mismatches
# ============================================================================

print("🔍 [CHECK 11/15] Service code inconsistencies...")
print("-" * 80)

# Check for unknown/invalid service codes
valid_services = ['DSH', 'AMN', 'KNZ', 'ESF', 'SND', 'MRF', 'KWD', 'WLT', 'FIN', 'HR', 
                 'ARB', 'ASSETS', 'CONTROLPLANE', 'PARTNER', 'ADMIN', 'OPS', 'FLEET',
                 'BI', 'CRM', 'MKT', 'SSOT', 'TECH', 'APP-USER', 'APP-PARTNER', 'APP-CAPTAIN',
                 'APP-FIELD', 'DASH-ADMIN', 'DASH-OPS', 'PLATFORM', 'SYSTEM', 'GENERAL']

unknown_services = ops_df[~ops_df['service_code'].isin(valid_services) & ops_df['service_code'].notna()]

if len(unknown_services) > 0:
    print(f"  ⚠️  Found {len(unknown_services)} operations with unknown service_code")
    unknown_codes = unknown_services['service_code'].unique()
    print(f"  • Unknown codes: {list(unknown_codes)}")
    
    issues_found['errors'].append({
        'type': 'UNKNOWN_SERVICE_CODE',
        'count': len(unknown_services),
        'unknown_codes': list(unknown_codes),
        'severity': 'MEDIUM',
    })
else:
    print(f"  ✅ All service codes are valid")

print()

# ============================================================================
# CHECK 12: Orphan operations (not in traces)
# ============================================================================

print("🔍 [CHECK 12/15] Orphan operations (not in traces)...")
print("-" * 80)

ops_set = set(ops_df['op_uid'].astype(str))
ops_in_trace = set(trace_df['OperationId'].dropna().astype(str))
orphan_ops = ops_set - ops_in_trace

print(f"  • Total operations: {len(ops_set)}")
print(f"  • In traces: {len(ops_in_trace)}")
print(f"  • Orphan: {len(orphan_ops)} ({len(orphan_ops)/len(ops_set)*100:.1f}%)")

if len(orphan_ops) > 0:
    # Group by service
    orphan_by_service = defaultdict(int)
    for op_uid in list(orphan_ops)[:1000]:  # Sample
        if op_uid in ops_df['op_uid'].values:
            service = ops_df[ops_df['op_uid'] == op_uid].iloc[0]['service_code']
            orphan_by_service[service] += 1
    
    print(f"  Top services with orphan ops:")
    for service, count in sorted(orphan_by_service.items(), key=lambda x: x[1], reverse=True)[:10]:
        print(f"    • {service}: {count} operations")
    
    issues_found['gaps'].append({
        'type': 'ORPHAN_OPERATIONS',
        'count': len(orphan_ops),
        'by_service': dict(orphan_by_service),
        'severity': 'MEDIUM',
    })

print()

# ============================================================================
# CHECK 13: Orphan screens (not in traces)
# ============================================================================

print("🔍 [CHECK 13/15] Orphan screens (not in traces)...")
print("-" * 80)

screens_set = set(screens_df['ScreenId'].astype(str))
screens_in_trace = set(trace_df['ScreenId'].dropna().astype(str))
orphan_screens = screens_set - screens_in_trace

print(f"  • Total screens: {len(screens_set)}")
print(f"  • In traces: {len(screens_in_trace)}")
print(f"  • Orphan: {len(orphan_screens)} ({len(orphan_screens)/len(screens_set)*100:.1f}%)")

if len(orphan_screens) > 0:
    issues_found['gaps'].append({
        'type': 'ORPHAN_SCREENS',
        'count': len(orphan_screens),
        'severity': 'LOW',
    })

print()

# ============================================================================
# CHECK 14: Data type / encoding issues
# ============================================================================

print("🔍 [CHECK 14/15] Data type / encoding issues...")
print("-" * 80)

# Check for weird characters or encoding issues
def check_encoding_issues(df, column_name):
    """Check for potential encoding issues in a column."""
    issues = []
    if column_name in df.columns:
        for val in df[column_name].dropna().unique()[:1000]:  # Sample
            val_str = str(val)
            if any(ord(c) > 127 and c not in 'أبتثجحخدذرزسشصضطظعغفقكلمنهويءآإى' for c in val_str):
                issues.append(val_str)
    return issues

# Check operations
ops_encoding = check_encoding_issues(ops_df, 'op_uid')
if len(ops_encoding) > 0:
    print(f"  ⚠️  Found {len(ops_encoding)} operations with potential encoding issues")
    print(f"  Sample: {ops_encoding[:5]}")
else:
    print(f"  ✅ No encoding issues in operations")

print()

# ============================================================================
# CHECK 15: DSH specific validation
# ============================================================================

print("🔍 [CHECK 15/15] DSH specific validation...")
print("-" * 80)

dsh_ops = ops_df[ops_df['service_code'] == 'DSH']
dsh_screens = screens_df[screens_df['RelatedService'] == 'DSH']

print(f"  DSH Operations: {len(dsh_ops)}")
print(f"    • With surface: {len(dsh_ops[dsh_ops['surface_id'].notna()])} ({len(dsh_ops[dsh_ops['surface_id'].notna()])/len(dsh_ops)*100:.1f}%)")
print(f"    • In traces: {len(set(dsh_ops['op_uid']) & ops_in_trace)} ({len(set(dsh_ops['op_uid']) & ops_in_trace)/len(dsh_ops)*100:.1f}%)")
print()

print(f"  DSH Screens: {len(dsh_screens)}")
print(f"    • With consistent format: {len(dsh_screens[~dsh_screens['SurfaceId'].str.match(r'^[a-z]', na=False)])} ({len(dsh_screens[~dsh_screens['SurfaceId'].str.match(r'^[a-z]', na=False)])/len(dsh_screens)*100:.1f}%)")
print(f"    • In traces: {len(set(dsh_screens['ScreenId']) & screens_in_trace)} ({len(set(dsh_screens['ScreenId']) & screens_in_trace)/len(dsh_screens)*100:.1f}%)")
print()

# DSH quality score
dsh_quality_score = (
    (len(dsh_ops[dsh_ops['surface_id'].notna()])/len(dsh_ops) * 0.33) +
    (len(set(dsh_ops['op_uid']) & ops_in_trace)/len(dsh_ops) * 0.33) +
    (len(dsh_screens[~dsh_screens['SurfaceId'].str.match(r'^[a-z]', na=False)])/len(dsh_screens) * 0.34)
) * 100

print(f"  🎯 DSH Quality Score: {dsh_quality_score:.1f}% / 100%")
print()

# ============================================================================
# SUMMARY
# ============================================================================

print("=" * 80)
print("📊 AUDIT SUMMARY")
print("=" * 80)
print()

total_issues = sum([
    len(issues_found['duplicates']),
    len(issues_found['gaps']),
    len(issues_found['errors']),
    len(issues_found['inconsistencies']),
])

print(f"🔍 Issues Found:")
print(f"  • Duplicates: {len(issues_found['duplicates'])}")
print(f"  • Gaps: {len(issues_found['gaps'])}")
print(f"  • Errors: {len(issues_found['errors'])}")
print(f"  • Inconsistencies: {len(issues_found['inconsistencies'])}")
print(f"  • TOTAL: {total_issues}")
print()

if total_issues == 0:
    print("  ✅ NO ISSUES FOUND - System is in excellent state!")
else:
    print("  ⚠️  Issues detected - Review required")
    print()
    
    print("  By Severity:")
    severity_counts = {'CRITICAL': 0, 'HIGH': 0, 'MEDIUM': 0, 'LOW': 0}
    for category in issues_found.values():
        for issue in category:
            severity_counts[issue.get('severity', 'UNKNOWN')] += 1
    
    for severity, count in severity_counts.items():
        if count > 0:
            print(f"    • {severity}: {count} issues")

print()

# Save results
results = {
    'timestamp': datetime.now().isoformat(),
    'audit_type': 'comprehensive_validation',
    'total_issues_found': total_issues,
    'issues': issues_found,
    'statistics': {
        'total_operations': len(ops_df),
        'total_screens': len(screens_df),
        'total_traces': len(trace_df),
        'total_oas_ops': len(oas_df),
        'total_vars': len(vars_df),
    },
    'dsh_quality_score': dsh_quality_score,
}

output_file = 'reports/comprehensive_audit_validation_results.json'
with open(output_file, 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

print(f"💾 Full results saved: {output_file}")
print()

print("=" * 80)
print(f"✅ Audit Complete!")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print("=" * 80)

