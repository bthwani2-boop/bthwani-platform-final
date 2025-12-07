#!/usr/bin/env python3
"""
Phase 1 - Tasks 04 & 05
"""

import csv
import os
import re
from pathlib import Path

REPO_ROOT = Path.cwd()

print("\n🚀 Phase 1 - Tasks 04 & 05")
print("=" * 60)

# ============================================================================
# Task-04: Service-Level OpenAPI → Master_OpenAPI
# ============================================================================

def task04_service_operations():
    print("\n📋 Task-04: Extracting Service-Level Operations...")
    
    oas_dir = REPO_ROOT / "oas/services"
    service_specs = list(oas_dir.glob("*/openapi.yaml"))
    
    print(f"✓ Found {len(service_specs)} service OpenAPI specs")
    
    all_paths = set()
    
    for spec in service_specs:
        try:
            content = spec.read_text(encoding='utf-8')
            # Extract paths
            for match in re.finditer(r'^\s+(\/[^\s:]+):', content, re.MULTILINE):
                path = match.group(1).strip()
                all_paths.add(path)
        except Exception as e:
            print(f"⚠️  Error reading {spec}: {e}")
    
    print(f"✓ Extracted {len(all_paths)} paths from service-level specs")
    
    # Check Master_OpenAPI
    master_oas = REPO_ROOT / "oas/Master_OpenAPI.yaml"
    master_content = master_oas.read_text(encoding='utf-8')
    
    missing = [p for p in all_paths if p not in master_content]
    print(f"✓ Found {len(missing)} paths NOT in Master_OpenAPI")
    
    if missing:
        report_file = REPO_ROOT / "reports/missing_paths_master_openapi_20251203.txt"
        report_file.write_text('\n'.join(sorted(missing)), encoding='utf-8')
        print(f"✅ Saved missing paths to: {report_file}")
    
    return len(missing)

# ============================================================================
# Task-05: Frontend Screens → Master_SCREENS
# ============================================================================

def task05_frontend_screens():
    print("\n📋 Task-05: Extracting Frontend Screens...")
    
    # Find all screen files
    apps_dir = REPO_ROOT / "apps"
    web_dir = REPO_ROOT / "web"
    
    screen_files = []
    screen_files.extend(apps_dir.glob("*/src/**/*Screen.tsx"))
    screen_files.extend(apps_dir.glob("*/src/**/*screen.tsx"))
    screen_files.extend(web_dir.glob("*/src/**/page.tsx"))
    
    print(f"✓ Found {len(screen_files)} screen files")
    
    # Extract screen info
    screens = []
    for screen_file in screen_files:
        relative_path = str(screen_file.relative_to(REPO_ROOT)).replace('\\', '/')
        file_name = screen_file.stem
        
        # Generate ScreenId
        if file_name.endswith('Screen'):
            screen_id = file_name.replace('Screen', '').upper()
        else:
            screen_id = file_name.upper()
        
        # Determine surface
        if 'app-user' in relative_path:
            surface = 'APP-USER'
        elif 'app-partner' in relative_path:
            surface = 'APP-PARTNER'
        elif 'app-captain' in relative_path:
            surface = 'APP-CAPTAIN'
        elif 'app-field' in relative_path:
            surface = 'APP-FIELD'
        elif 'web/webapp' in relative_path:
            surface = 'WEB-APP'
        elif 'web/partner-portal' in relative_path:
            surface = 'WEB-PARTNER'
        elif 'web/dashboards' in relative_path:
            surface = 'DASH-ADMIN'
        else:
            surface = 'UNKNOWN'
        
        # Determine service from path
        service = ''
        if '/dsh/' in relative_path:
            service = 'DSH'
        elif '/amn/' in relative_path:
            service = 'AMN'
        elif '/arb/' in relative_path:
            service = 'ARB'
        elif '/knz/' in relative_path:
            service = 'KNZ'
        elif '/kwd/' in relative_path:
            service = 'KWD'
        elif '/esf/' in relative_path:
            service = 'ESF'
        elif '/mrf/' in relative_path:
            service = 'MRF'
        elif '/snd/' in relative_path:
            service = 'SND'
        elif '/wallet/' in relative_path or '/wlt/' in relative_path:
            service = 'WLT'
        
        screens.append({
            'SourceFile': relative_path,
            'SurfaceId': surface,
            'ScreenId': screen_id,
            'ScreenTitle': screen_id,
            'RelatedService': service,
            'MainEndpoint': '',
            'Role': 'user',
            'Status': 'ACTIVE'
        })
    
    # Load existing screens
    screens_file = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
    with open(screens_file, 'r', encoding='utf-8') as f:
        existing = {row.get('ScreenId', '') for row in csv.DictReader(f)}
    
    new_screens = [s for s in screens if s['ScreenId'] not in existing]
    print(f"✓ Found {len(new_screens)} NEW screens not in Master")
    
    if new_screens:
        with open(screens_file, 'a', encoding='utf-8', newline='') as f:
            writer = csv.DictWriter(f, fieldnames=list(new_screens[0].keys()))
            writer.writerows(new_screens)
        print(f"✅ Added {len(new_screens)} new screens")
    
    return len(new_screens)

# ============================================================================
# Main
# ============================================================================

try:
    results = {
        'task04': task04_service_operations(),
        'task05': task05_frontend_screens(),
    }
    
    print("\n" + "=" * 60)
    print("✅ Tasks 04 & 05 COMPLETE!")
    print("\n📊 Summary:")
    print(f"  - Task-04: {results['task04']} missing paths identified")
    print(f"  - Task-05: {results['task05']} screens added")
    print("=" * 60)
    
except Exception as e:
    print(f"\n❌ Error: {e}")
    import traceback
    traceback.print_exc()
    exit(1)

