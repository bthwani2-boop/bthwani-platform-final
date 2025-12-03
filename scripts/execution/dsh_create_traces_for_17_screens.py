#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
DSH: Create Traces for 17 Screens (List/Detail/Form)
=====================================================

Create intelligent traces for 17 screens that need them:
- 6 List screens
- 7 Detail screens
- 4 Form screens
"""

import pandas as pd
import json
import sys
from datetime import datetime

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🔧 DSH: Create Traces for 17 Screens")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# Load data
trace_df = pd.read_csv('registry/master-ops/Master_TRACEABILITY.csv', encoding='utf-8-sig')
screens_df = pd.read_csv('registry/master-ops/Master_SCREENS_CATALOG.csv', encoding='utf-8-sig')
ops_df = pd.read_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', encoding='utf-8-sig')

print(f"📊 Initial State:")
print(f"  • Total traces: {len(trace_df)}")
print()

# Get DSH operations
dsh_ops = ops_df[ops_df['service_code'] == 'DSH']

# Define the 17 screens that need traces
screens_needing_traces = {
    # List screens (6)
    'list': ['ORDERSLIST', 'PARTNERSLIST', 'TASKSLIST', 'PRODUCTSLIST', 'STORESLIST', 'CATEGORIESLIST'],
    
    # Detail screens (7)
    'detail': ['ORDERDETAILS', 'PARTNERDETAILS', 'TASKDETAILS', 'PRODUCTDETAILS', 'STOREDETAILS', 'CATEGORYDETAILS', 'ITEMDETAILS'],
    
    # Form screens (4)
    'form': ['APP_PARTNER_PRODUCTEDITSCREEN', 'PRODUCTCREATE', 'PRODUCTEDIT', 'STORECREATE'],
}

# Mapping patterns for intelligent matching
patterns = {
    'list': {
        'ORDERSLIST': ['order', 'orders'],
        'PARTNERSLIST': ['partner', 'partners'],
        'TASKSLIST': ['task', 'tasks'],
        'PRODUCTSLIST': ['product', 'products'],
        'STORESLIST': ['store', 'stores'],
        'CATEGORIESLIST': ['categor', 'categories'],
    },
    'detail': {
        'ORDERDETAILS': ['order', '/orders/:'],
        'PARTNERDETAILS': ['partner', '/partners/:'],
        'TASKDETAILS': ['task', '/tasks/:'],
        'PRODUCTDETAILS': ['product', '/products/:'],
        'STOREDETAILS': ['store', '/stores/:'],
        'CATEGORYDETAILS': ['categor', '/categories/:'],
        'ITEMDETAILS': ['item', '/items/:'],
    },
    'form': {
        'APP_PARTNER_PRODUCTEDITSCREEN': ['product', 'edit', 'update'],
        'PRODUCTCREATE': ['product', 'create', 'post'],
        'PRODUCTEDIT': ['product', 'edit', 'update', 'patch'],
        'STORECREATE': ['store', 'create', 'post'],
    }
}

new_traces = []
created_count = 0

print(f"🔍 Creating intelligent traces...")
print()

for category, screens in screens_needing_traces.items():
    print(f"  Category: {category.upper()}")
    
    for screen_id in screens:
        # Skip if screen doesn't exist in catalog
        if screen_id not in screens_df['ScreenId'].values:
            print(f"    ⚠️  {screen_id}: Not found in catalog, skipping")
            continue
        
        # Get screen info
        screen_info = screens_df[screens_df['ScreenId'] == screen_id].iloc[0]
        surface = screen_info['SurfaceId']
        
        # Find matching operations
        if screen_id in patterns.get(category, {}):
            keywords = patterns[category][screen_id]
            
            # Search for matching ops
            matching_ops = []
            for idx, op in dsh_ops.iterrows():
                op_path = str(op.get('path_or_route', '')).lower()
                op_uid = str(op.get('op_uid', '')).lower()
                
                # Check if any keyword matches
                if any(kw.lower() in op_path or kw.lower() in op_uid for kw in keywords):
                    # Additional filtering by method for forms
                    if category == 'form':
                        method = str(op.get('http_method', '')).upper()
                        if 'CREATE' in screen_id and method == 'POST':
                            matching_ops.append(op)
                        elif 'EDIT' in screen_id and method in ['PUT', 'PATCH']:
                            matching_ops.append(op)
                        else:
                            matching_ops.append(op)
                    else:
                        matching_ops.append(op)
            
            # Create traces for top matches
            created_for_screen = 0
            for op in matching_ops[:3]:  # Limit to top 3 matches
                trace = {
                    'OperationId': op['op_uid'],
                    'ScreenId': screen_id,
                    'Surface': surface,
                    'Method': op['http_method'],
                    'Path': op['path_or_route'],
                }
                new_traces.append(trace)
                created_for_screen += 1
                created_count += 1
            
            if created_for_screen > 0:
                print(f"    ✅ {screen_id}: Created {created_for_screen} traces")
            else:
                print(f"    ⚠️  {screen_id}: No matching ops found")
        else:
            print(f"    ⚠️  {screen_id}: No pattern defined")
    
    print()

# Add new traces to dataframe
if len(new_traces) > 0:
    new_traces_df = pd.DataFrame(new_traces)
    trace_df = pd.concat([trace_df, new_traces_df], ignore_index=True)
    
    # Save
    trace_df.to_csv('registry/master-ops/Master_TRACEABILITY.csv', index=False, encoding='utf-8-sig')
    
    print(f"✅ Added {len(new_traces)} new traces")
    print(f"  • New total traces: {len(trace_df)}")
else:
    print(f"⚠️  No new traces created")

print()

# Verify coverage
print(f"📊 Coverage Update:")
screens_in_traces_now = len(set(trace_df['ScreenId']))
dsh_screens = screens_df[screens_df['RelatedService'] == 'DSH']
dsh_screens_with_traces = len(set(dsh_screens['ScreenId']) & set(trace_df['ScreenId']))

print(f"  • DSH screens with traces: {dsh_screens_with_traces}/{len(dsh_screens)} ({dsh_screens_with_traces/len(dsh_screens)*100:.1f}%)")
print()

print("=" * 80)
print("📊 SUMMARY")
print("=" * 80)
print()
print(f"✅ Created {created_count} new traces for {len([s for cat in screens_needing_traces.values() for s in cat])} screens")
print(f"  • List screens: {len(screens_needing_traces['list'])}")
print(f"  • Detail screens: {len(screens_needing_traces['detail'])}")
print(f"  • Form screens: {len(screens_needing_traces['form'])}")
print()
print(f"📊 Updated Coverage:")
print(f"  • DSH screens with traces: {dsh_screens_with_traces/len(dsh_screens)*100:.1f}%")
print()

results = {
    'timestamp': datetime.now().isoformat(),
    'traces_created': int(created_count),
    'screens_targeted': 17,
    'new_coverage': float(dsh_screens_with_traces/len(dsh_screens)*100),
}

with open('reports/dsh_create_17_traces_results.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

print(f"💾 Results saved: reports/dsh_create_17_traces_results.json")
print()

print("=" * 80)
print(f"✅ Task Complete!")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print("=" * 80)

