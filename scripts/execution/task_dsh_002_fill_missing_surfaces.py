#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TASK-DSH-002: Fill 180 missing surface_id in DSH operations
============================================================

Strategy:
1. Use path patterns to infer surface
2. Use backend endpoints analysis
3. Use op_uid patterns
4. Use controller context
"""

import pandas as pd
import json
import sys
from datetime import datetime

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🔧 TASK-DSH-002: Fill Missing Surface IDs in DSH")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# Load files
print("📂 Loading files...")
df = pd.read_csv(
    'registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv',
    encoding='utf-8-sig'
)

# Load backend analysis
with open('reports/dsh_backend_controllers_deep_analysis.json', 'r', encoding='utf-8') as f:
    backend_data = json.load(f)

print(f"  ✅ Operations: {len(df)}")
print(f"  ✅ Backend endpoints: {backend_data['total_endpoints']}")
print()

# Filter DSH operations with missing surface_id
dsh_ops = df[df['service_code'] == 'DSH'].copy()
dsh_missing_surface = dsh_ops[dsh_ops['surface_id'].isna()]

print(f"📊 DSH Operations:")
print(f"  • Total DSH: {len(dsh_ops)}")
print(f"  • Missing surface_id: {len(dsh_missing_surface)}")
print(f"  • Percentage: {len(dsh_missing_surface) / len(dsh_ops) * 100:.1f}%")
print()

if len(dsh_missing_surface) == 0:
    print("✅ No missing surface_id in DSH!")
    sys.exit(0)

# Create path → surface mapping from backend analysis
backend_path_mapping = {}
for endpoint in backend_data['endpoints']:
    path = endpoint['path'].lower()
    surface = endpoint['inferred_surface']
    if surface != 'UNKNOWN':
        backend_path_mapping[path] = surface

print(f"📚 Created mapping from {len(backend_path_mapping)} backend endpoints")
print()

# Enrichment strategies
print("🔧 Enrichment Strategies:")
print("  1. Match with backend endpoints (exact path)")
print("  2. Pattern matching on path")
print("  3. Pattern matching on op_uid")
print("  4. Controller-based inference")
print()

def infer_surface_from_path(path, op_uid):
    """Infer surface from path and op_uid patterns."""
    
    if not path or str(path) == 'nan':
        path = ''
    if not op_uid or str(op_uid) == 'nan':
        op_uid = ''
    
    text = f"{path} {op_uid}".lower()
    
    # Priority 1: Exact match from backend
    path_clean = path.lower().strip()
    if path_clean in backend_path_mapping:
        return backend_path_mapping[path_clean]
    
    # Priority 2: User patterns
    if any(kw in text for kw in ['/user/', '/customer/', '/dls/orders', '/dls/cart', 
                                   '/dls/checkout', '/dls/home', '/dls/search']):
        # Check if it's not partner-specific
        if not any(kw in text for kw in ['/partner/', '/store/owner']):
            return 'APP-USER'
    
    # Priority 3: Partner patterns
    if any(kw in text for kw in ['/partner/', '/store/', '/partner/orders', 
                                   '/partner/products', '/dls/store', 'partner_']):
        return 'APP-PARTNER'
    
    # Priority 4: Captain patterns
    if any(kw in text for kw in ['/captain/', '/delivery/', '/driver/', 
                                   '/dls/captain', 'captain_', '/deliveries']):
        return 'APP-CAPTAIN'
    
    # Priority 5: Field agent patterns
    if any(kw in text for kw in ['/field/', '/agent/', 'field_']):
        return 'APP-FIELD'
    
    # Priority 6: Dashboard patterns
    if any(kw in text for kw in ['/admin/', '/ops/', '/fleet/', '/bi/', 
                                   'admin_', 'dashboard_']):
        if '/fleet/' in text:
            return 'DASH-FLEET'
        elif '/ops/' in text:
            return 'DASH-OPS'
        elif '/admin/' in text:
            return 'DASH-ADMIN'
        elif '/bi/' in text:
            return 'DASH-BI'
        else:
            return 'DASH-ADMIN'  # Default for dashboards
    
    # Priority 7: Generic DSH paths
    if any(kw in text for kw in ['/dls/', '/dsh/', '/api/dls', '/api/dsh']):
        # Try to infer from sub-path
        if '/orders' in text and '/partner' not in text and '/captain' not in text:
            return 'APP-USER'  # Generic orders are usually user
        elif '/categories' in text or '/products' in text:
            return 'APP-USER'  # Browsing is user
        elif '/families' in text:
            return 'APP-USER'  # Families feature is user
    
    # Priority 8: Route operations
    if 'route:' in text:
        # Extract surface from op_uid pattern
        if 'user:route:' in text:
            return 'APP-USER'
        elif 'partner:route:' in text:
            return 'APP-PARTNER'
        elif 'captain:route:' in text:
            return 'APP-CAPTAIN'
        elif 'field:route:' in text:
            return 'APP-FIELD'
    
    return None

# Apply enrichment
enriched_count = 0
surface_assignments = {}

for idx in dsh_missing_surface.index:
    path = df.at[idx, 'path_or_route']
    op_uid = df.at[idx, 'op_uid']
    
    surface = infer_surface_from_path(path, op_uid)
    
    if surface:
        df.at[idx, 'surface_id'] = surface
        enriched_count += 1
        surface_assignments[surface] = surface_assignments.get(surface, 0) + 1

print(f"✅ Enrichment Complete:")
print(f"  • Enriched: {enriched_count} operations")
print(f"  • Remaining empty: {df[(df['service_code'] == 'DSH') & (df['surface_id'].isna())].shape[0]}")
print()

print(f"📊 Surface assignments:")
for surface, count in sorted(surface_assignments.items(), key=lambda x: x[1], reverse=True):
    print(f"  • {surface}: {count} operations")
print()

# Validation
dsh_updated = df[df['service_code'] == 'DSH']
missing_after = dsh_updated['surface_id'].isna().sum()

print(f"🔍 Validation:")
print(f"  • Missing surface_id before: {len(dsh_missing_surface)}")
print(f"  • Missing surface_id after: {missing_after}")
print(f"  • Reduction: {len(dsh_missing_surface) - missing_after}")
print(f"  • Success rate: {enriched_count / len(dsh_missing_surface) * 100:.1f}%")
print()

# Surface distribution after
print(f"📊 DSH Surface distribution (after enrichment):")
surface_dist = dsh_updated['surface_id'].value_counts()
for surface, count in surface_dist.items():
    print(f"  • {surface}: {count} operations ({count / len(dsh_updated) * 100:.1f}%)")
print()

# Save
if enriched_count > 0:
    print("💾 Saving enriched file...")
    df.to_csv(
        'registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv',
        index=False,
        encoding='utf-8-sig'
    )
    print("  ✅ Saved")
    print()
else:
    print("⚠️  No enrichment performed!")

# Summary
print("=" * 80)
print("📊 TASK-DSH-002 SUMMARY")
print("=" * 80)
print(f"✅ Successfully enriched {enriched_count} DSH operations")
print(f"✅ Coverage: {(len(dsh_updated) - missing_after) / len(dsh_updated) * 100:.1f}%")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print("=" * 80)

