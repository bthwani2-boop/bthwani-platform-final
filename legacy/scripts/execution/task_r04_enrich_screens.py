#!/usr/bin/env python3
"""
Task-R04: Enrich Master_SCREENS - fill empty columns
Risk: LOW (large volume)
Estimated: 650 rows
"""

import pandas as pd
import sys
import re
from pathlib import Path

def enrich_screens():
    """Enrich Master_SCREENS with ScreenTitle, RelatedService, MainEndpoint"""
    
    print("=" * 60)
    print("Task-R04: Enrich Master_SCREENS")
    print("=" * 60)
    
    master_screens_path = Path("registry/master-ops/Master_SCREENS_CATALOG.csv")
    master_trace_path = Path("registry/master-ops/Master_TRACEABILITY.csv")
    
    print(f"📖 Reading {master_screens_path}...")
    df_screens = pd.read_csv(master_screens_path, encoding='utf-8-sig', comment='#')
    
    print(f"   Total screens: {len(df_screens)}")
    
    # Count empty columns
    empty_title = df_screens['ScreenTitle'].isna() | (df_screens['ScreenTitle'] == '')
    empty_service = df_screens['RelatedService'].isna() | (df_screens['RelatedService'] == '')
    empty_endpoint = df_screens['MainEndpoint'].isna() | (df_screens['MainEndpoint'] == '')
    
    print(f"   Empty ScreenTitle: {empty_title.sum()}")
    print(f"   Empty RelatedService: {empty_service.sum()}")
    print(f"   Empty MainEndpoint: {empty_endpoint.sum()}")
    
    # Read traceability for mapping
    print(f"\n📖 Reading {master_trace_path}...")
    df_trace = pd.read_csv(master_trace_path, encoding='utf-8-sig', comment='#')
    
    # Create mappings
    screen_to_service = {}
    screen_to_endpoint = {}
    
    for _, row in df_trace.iterrows():
        screen_id = row.get('ScreenId')
        operation_id = row.get('OperationId')
        path = row.get('Path')
        
        if pd.notna(screen_id):
            # Extract service from operation_id (format: SERVICE:METHOD:path)
            if pd.notna(operation_id) and ':' in str(operation_id):
                parts = str(operation_id).split(':')
                if len(parts) >= 1:
                    service = parts[0]
                    screen_to_service[screen_id] = service
            
            # Store endpoint
            if pd.notna(path):
                screen_to_endpoint[screen_id] = path
    
    print(f"   Created mappings for {len(screen_to_service)} screens")
    
    # Enrich
    enriched = {'title': 0, 'service': 0, 'endpoint': 0}
    
    for idx, row in df_screens.iterrows():
        screen_id = row['ScreenId']
        
        # Enrich ScreenTitle from ScreenId if empty
        if pd.isna(row['ScreenTitle']) or row['ScreenTitle'] == '':
            # Convert ScreenId to readable title
            # E.g., APP_USER_HOME_SCREEN → Home Screen
            title = str(screen_id).replace('_', ' ').title()
            # Remove surface prefix
            title = re.sub(r'^(APP|DASH|WEB)[_\-]+(USER|PARTNER|CAPTAIN|FIELD|ADMIN|OPS|FIN|HR)\s+', '', title)
            df_screens.at[idx, 'ScreenTitle'] = title
            enriched['title'] += 1
        
        # Enrich RelatedService from trace mapping
        if (pd.isna(row['RelatedService']) or row['RelatedService'] == '') and screen_id in screen_to_service:
            df_screens.at[idx, 'RelatedService'] = screen_to_service[screen_id]
            enriched['service'] += 1
        
        # Enrich MainEndpoint from trace mapping
        if (pd.isna(row['MainEndpoint']) or row['MainEndpoint'] == '') and screen_id in screen_to_endpoint:
            df_screens.at[idx, 'MainEndpoint'] = screen_to_endpoint[screen_id]
            enriched['endpoint'] += 1
    
    print(f"\n✅ Enrichment complete:")
    print(f"   ScreenTitle enriched: {enriched['title']}")
    print(f"   RelatedService enriched: {enriched['service']}")
    print(f"   MainEndpoint enriched: {enriched['endpoint']}")
    print(f"   Total cells enriched: {sum(enriched.values())}")
    
    # Save
    print(f"\n💾 Saving to {master_screens_path}...")
    df_screens.to_csv(master_screens_path, index=False, encoding='utf-8-sig')
    
    print("\n" + "=" * 60)
    print("✅ Task-R04 COMPLETE")
    print("=" * 60)
    
    return True

if __name__ == "__main__":
    try:
        success = enrich_screens()
        sys.exit(0 if success else 1)
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

