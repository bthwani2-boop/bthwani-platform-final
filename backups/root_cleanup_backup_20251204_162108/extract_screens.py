#!/usr/bin/env python3
"""Extract screens from Surface metadata in external OpenAPI file"""

import re
import csv

def extract_surfaces_from_openapi(file_path):
    """Extract all Surface metadata from OpenAPI file."""
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Pattern to match Surface: metadata
    pattern = r'Surface:\s+([^\n]+)'
    matches = re.findall(pattern, content)
    
    # Parse surfaces
    all_surfaces = set()
    for match in matches:
        # Split by comma to handle multiple surfaces
        surfaces = [s.strip() for s in match.split(',')]
        all_surfaces.update(surfaces)
    
    return sorted(all_surfaces)

def parse_surface_id(surface):
    """Parse surface string into components."""
    # Format: app-user:amn/quote or dashboards:auth/login
    if ':' in surface:
        surface_type, screen_path = surface.split(':', 1)
        return surface_type, screen_path
    return surface, ''

def main():
    print("Extracting surfaces from external OpenAPI file...")
    surfaces = extract_surfaces_from_openapi('ززززززززززززززززززززززOpenAPI.yaml')
    
    print(f"\nFound {len(surfaces)} unique surfaces\n")
    
    # Read existing screens
    existing_screens = set()
    try:
        with open('contracts/ui/Master_SCREENS_CATALOG.csv', 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                if row.get('ScreenId'):
                    existing_screens.add(row['ScreenId'])
    except Exception as e:
        print(f"Note: Could not read existing screens: {e}")
    
    print(f"Existing screens in catalog: {len(existing_screens)}")
    
    # Generate new screen entries
    new_screens = []
    for surface in surfaces:
        surface_type, screen_path = parse_surface_id(surface)
        
        # Generate screen_id
        screen_id = surface.replace(':', '_').replace('/', '_').replace('-', '_')
        
        if screen_id not in existing_screens:
            # Determine service from screen_path
            service = ''
            if '/' in screen_path:
                service = screen_path.split('/')[0].upper()
            
            # Determine role from surface_type
            role = ''
            if 'user' in surface_type.lower():
                role = 'user'
            elif 'partner' in surface_type.lower():
                role = 'partner'
            elif 'captain' in surface_type.lower():
                role = 'captain'
            elif 'field' in surface_type.lower():
                role = 'field_agent'
            elif 'dash' in surface_type.lower():
                role = 'admin'
            
            new_screens.append({
                'SourceFile': 'External_OpenAPI_Intake',
                'SurfaceId': surface_type.upper(),
                'ScreenId': screen_id,
                'ScreenTitle': screen_path.replace('/', ' ').title() if screen_path else surface_type,
                'RelatedService': service,
                'MainEndpoint': '',
                'Role': role,
                'Status': 'DRAFT'
            })
    
    print(f"New screens to add: {len(new_screens)}\n")
    
    if new_screens:
        # Append to Master_SCREENS_CATALOG.csv
        with open('contracts/ui/Master_SCREENS_CATALOG.csv', 'a', encoding='utf-8', newline='') as f:
            writer = csv.DictWriter(f, fieldnames=[
                'SourceFile', 'SurfaceId', 'ScreenId', 'ScreenTitle',
                'RelatedService', 'MainEndpoint', 'Role', 'Status'
            ])
            
            for screen in new_screens:
                writer.writerow(screen)
        
        print(f"✓ Added {len(new_screens)} new screens to Master_SCREENS_CATALOG.csv")
        
        # Show first 10
        print("\nFirst 10 new screens:")
        for i, screen in enumerate(new_screens[:10], 1):
            print(f"  {i}. {screen['ScreenId']} ({screen['SurfaceId']})")
    else:
        print("No new screens to add - all surfaces already in catalog")

if __name__ == '__main__':
    main()

