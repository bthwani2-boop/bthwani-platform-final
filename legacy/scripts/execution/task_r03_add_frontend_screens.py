#!/usr/bin/env python3
"""
Task-R03: Add missing frontend screens from React/RN files
Safe to execute: YES (adds new rows only)
Risk: LOW
Estimated time: ~10 minutes
"""

import pandas as pd
import sys
import re
from pathlib import Path

def discover_frontend_screens():
    """Discover screens from React Native / React files"""
    
    print("=" * 60)
    print("Task-R03: Add Missing Frontend Screens")
    print("=" * 60)
    
    # Read current screens
    master_screens_path = Path("registry/master-ops/Master_SCREENS_CATALOG.csv")
    
    print(f"📖 Reading {master_screens_path}...")
    try:
        df_screens = pd.read_csv(master_screens_path, encoding='utf-8-sig', comment='#')
    except:
        df_screens = pd.read_csv(master_screens_path, encoding='latin1', comment='#')
    
    print(f"   Current screens: {len(df_screens)}")
    
    # Get existing screen IDs
    existing_screens = set(df_screens['ScreenId'].dropna())
    print(f"   Unique ScreenIds: {len(existing_screens)}")
    
    # Discover screen files
    apps_path = Path("apps")
    web_path = Path("web")
    
    screen_files = []
    screen_files.extend(list(apps_path.rglob("*Screen.tsx")))
    screen_files.extend(list(apps_path.rglob("*Screen.ts")))
    screen_files.extend(list(web_path.rglob("*Page.tsx")))
    screen_files.extend(list(web_path.rglob("*Screen.tsx")))
    
    print(f"\n🔍 Scanning {len(screen_files)} screen files...")
    
    discovered_screens = []
    
    for screen_file in screen_files:
        try:
            content = screen_file.read_text(encoding='utf-8')
        except:
            continue
        
        # Determine surface from path
        surface_id = 'UNKNOWN'
        if 'app-user' in str(screen_file):
            surface_id = 'APP-USER'
        elif 'app-partner' in str(screen_file):
            surface_id = 'APP-PARTNER'
        elif 'app-captain' in str(screen_file):
            surface_id = 'APP-CAPTAIN'
        elif 'app-field' in str(screen_file):
            surface_id = 'APP-FIELD'
        elif 'web/website' in str(screen_file):
            surface_id = 'WEB-SITE'
        elif 'web/webapp' in str(screen_file):
            surface_id = 'WEB-APP'
        elif 'web/partner' in str(screen_file):
            surface_id = 'WEB-PARTNER'
        
        # Extract screen name from filename
        screen_name = screen_file.stem  # e.g., HomeScreen -> HomeScreen
        
        # Create ScreenId
        screen_id = f"{surface_id}_{screen_name}".replace('-', '_').upper()
        
        # Check if exists
        if screen_id not in existing_screens:
            # Try to find related service from imports or API calls
            related_service = ''
            service_pattern = r'from.*["\'].*/(dsh|knz|amn|wlt|arb|snd|esf|mrf|kwd|fin|hr)'
            service_match = re.search(service_pattern, content, re.IGNORECASE)
            if service_match:
                related_service = service_match.group(1).upper()
            
            # Try to find API endpoint
            main_endpoint = ''
            endpoint_pattern = r'["\']/(api/[a-z\-/{}:]+)["\']'
            endpoint_match = re.search(endpoint_pattern, content)
            if endpoint_match:
                main_endpoint = endpoint_match.group(1)
            
            discovered_screens.append({
                'SourceFile': str(screen_file.relative_to('.')),
                'SurfaceId': surface_id,
                'ScreenId': screen_id,
                'ScreenTitle': screen_name.replace('Screen', '').replace('Page', ''),
                'RelatedService': related_service,
                'MainEndpoint': main_endpoint,
                'Role': '',
                'Status': 'ACTIVE'
            })
    
    print(f"\n📊 Discovery results:")
    print(f"   Total discovered: {len(discovered_screens)}")
    print(f"   New (not in Master): {len(discovered_screens)}")
    
    if not discovered_screens:
        print("\n✅ No new screens found - all screens are already documented!")
        return True
    
    # Show breakdown by surface
    if discovered_screens:
        df_new = pd.DataFrame(discovered_screens)
        print(f"\n   Breakdown by surface:")
        for surface, count in df_new['SurfaceId'].value_counts().items():
            print(f"      {surface}: {count}")
        
        # Add to master
        df_combined = pd.concat([df_screens, df_new], ignore_index=True)
        
        # Sort by SurfaceId and ScreenId
        df_combined = df_combined.sort_values(['SurfaceId', 'ScreenId'])
        
        # Save
        print(f"\n💾 Saving to {master_screens_path}...")
        df_combined.to_csv(master_screens_path, index=False, encoding='utf-8-sig')
        
        print("\n" + "=" * 60)
        print("✅ Task-R03 COMPLETE")
        print("=" * 60)
        print(f"Added {len(discovered_screens)} new screens")
    
    return True

if __name__ == "__main__":
    try:
        success = discover_frontend_screens()
        sys.exit(0 if success else 1)
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

