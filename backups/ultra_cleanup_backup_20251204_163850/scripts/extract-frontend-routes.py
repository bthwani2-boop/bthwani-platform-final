#!/usr/bin/env python3
"""
Frontend Routes Extractor - Phase 1.11
Extracts routes from Expo (app-*) and Next.js (web-*) applications
Comprehensive automated inventory for 100% accuracy
"""

import os
import re
import csv
import glob
from datetime import datetime
from typing import List, Dict, Any


def discover_expo_apps() -> List[str]:
    """
    PHASE 1.12: Discover all Expo applications (app-* directories)
    """
    expo_apps = []

    # Find all app-* directories
    for item in os.listdir('apps'):
        if item.startswith('app-') and os.path.isdir(os.path.join('apps', item)):
            expo_apps.append(item)

    return expo_apps


def extract_routes_from_expo_app(app_name: str) -> List[Dict[str, Any]]:
    """
    PHASE 1.12: Extract routes from a single Expo application
    Analyzes navigation files, screen components, and route definitions
    """
    routes = []
    app_path = f"apps/{app_name}"

    if not os.path.exists(app_path):
        return routes

    # Extract surface ID from app name (app-user -> USER)
    surface_id = app_name.replace('app-', '').upper()

    print(f"  Analyzing Expo app: {app_name} (surface: {surface_id})")

    # Look for navigation files
    nav_files = glob.glob(f"{app_path}/src/navigation/**/*.ts") + \
                glob.glob(f"{app_path}/src/navigation/**/*.tsx")

    for nav_file in nav_files:
        try:
            with open(nav_file, 'r', encoding='utf-8', errors='ignore') as f:
                content = f.read()

            # Extract route names from navigation definitions
            # Look for patterns like: SomeScreen: { screen: SomeScreen }
            route_matches = re.findall(r'(\w+Screen):\s*{\s*screen:\s*\w+', content, re.MULTILINE)

            for route_name in route_matches:
                # Clean route name
                clean_route = route_name.replace('Screen', '')

                route_data = {
                    'route': clean_route,
                    'surface_id': surface_id,
                    'app_type': 'expo',
                    'source_file': nav_file.replace('\\', '/'),
                    'component_type': 'screen',
                    'navigation_type': 'stack'
                }
                routes.append(route_data)

        except Exception as e:
            print(f"    Warning: Could not analyze {nav_file}: {str(e)}")

    # Look for screen files and extract additional route info
    screen_files = glob.glob(f"{app_path}/src/screens/**/*.tsx") + \
                   glob.glob(f"{app_path}/src/screens/**/*.ts")

    for screen_file in screen_files:
        try:
            with open(screen_file, 'r', encoding='utf-8', errors='ignore') as f:
                content = f.read()

            # Extract screen component name
            screen_match = re.search(r'export\s+(?:default\s+)?(?:function|const)\s+(\w+)', content)
            if screen_match:
                component_name = screen_match.group(1)

                # Check if this screen is already in routes
                existing_route = next((r for r in routes if r.get('component_name') == component_name), None)

                if existing_route:
                    # Update existing route with component info
                    existing_route['component_name'] = component_name
                    existing_route['file_path'] = screen_file.replace('\\', '/')
                else:
                    # Create new route entry
                    route_data = {
                        'route': component_name.replace('Screen', ''),
                        'surface_id': surface_id,
                        'app_type': 'expo',
                        'source_file': screen_file.replace('\\', '/'),
                        'component_name': component_name,
                        'component_type': 'screen',
                        'navigation_type': 'direct'
                    }
                    routes.append(route_data)

        except Exception as e:
            print(f"    Warning: Could not analyze screen {screen_file}: {str(e)}")

    return routes


def discover_nextjs_apps() -> List[str]:
    """
    PHASE 1.13: Discover all Next.js applications (web-* directories)
    """
    nextjs_apps = []

    # Find all web-* directories
    for item in os.listdir('apps'):
        if item.startswith('web-') and os.path.isdir(os.path.join('apps', item)):
            nextjs_apps.append(item)

    # Also check dashboards directory
    if os.path.exists('dashboards'):
        for item in os.listdir('dashboards'):
            if os.path.isdir(os.path.join('dashboards', item)):
                nextjs_apps.append(f"dashboards/{item}")

    return nextjs_apps


def extract_routes_from_nextjs_app(app_path: str) -> List[Dict[str, Any]]:
    """
    PHASE 1.13: Extract routes from a single Next.js application
    Handles both pages router and app router patterns
    """
    routes = []

    # Extract surface ID from app path
    if app_path.startswith('apps/web-'):
        surface_id = app_path.replace('apps/web-', '').upper()
    elif app_path.startswith('dashboards/'):
        surface_id = app_path.replace('dashboards/', '').replace('dash-', '').upper()
    else:
        surface_id = 'UNKNOWN'

    print(f"  Analyzing Next.js app: {app_path} (surface: {surface_id})")

    # Check for App Router (src/app or app directory)
    app_router_paths = [
        f"{app_path}/src/app",
        f"{app_path}/app"
    ]

    for app_dir in app_router_paths:
        if os.path.exists(app_dir):
            # Find all page.tsx/page.ts files
            page_files = glob.glob(f"{app_dir}/**/page.tsx", recursive=True) + \
                        glob.glob(f"{app_dir}/**/page.ts", recursive=True) + \
                        glob.glob(f"{app_dir}/**/page.jsx", recursive=True) + \
                        glob.glob(f"{app_dir}/**/page.js", recursive=True)

            for page_file in page_files:
                # Convert file path to route
                route = page_file.replace(app_dir, '').replace('/page.tsx', '').replace('/page.ts', '').replace('/page.jsx', '').replace('/page.js', '')

                if not route:
                    route = '/'

                route_data = {
                    'route': route,
                    'surface_id': surface_id,
                    'app_type': 'nextjs',
                    'router_type': 'app',
                    'source_file': page_file.replace('\\', '/'),
                    'component_type': 'page',
                    'file_type': 'page.tsx'
                }
                routes.append(route_data)

    # Check for Pages Router (src/pages or pages directory)
    pages_router_paths = [
        f"{app_path}/src/pages",
        f"{app_path}/pages"
    ]

    for pages_dir in pages_router_paths:
        if os.path.exists(pages_dir):
            # Find all .tsx/.ts/.jsx/.js files (excluding _app, _document, etc.)
            page_files = glob.glob(f"{pages_dir}/**/*.tsx", recursive=True) + \
                        glob.glob(f"{pages_dir}/**/*.ts", recursive=True) + \
                        glob.glob(f"{pages_dir}/**/*.jsx", recursive=True) + \
                        glob.glob(f"{pages_dir}/**/*.js", recursive=True)

            for page_file in page_files:
                # Skip special Next.js files
                filename = os.path.basename(page_file)
                if filename.startswith('_') or filename in ['index.tsx', 'index.ts', 'index.jsx', 'index.js']:
                    continue

                # Convert file path to route
                route = page_file.replace(pages_dir, '').replace('.tsx', '').replace('.ts', '').replace('.jsx', '').replace('.js', '')

                if route.endswith('/index'):
                    route = route[:-6]  # Remove /index

                if not route:
                    route = '/'

                route_data = {
                    'route': route,
                    'surface_id': surface_id,
                    'app_type': 'nextjs',
                    'router_type': 'pages',
                    'source_file': page_file.replace('\\', '/'),
                    'component_type': 'page',
                    'file_type': filename
                }
                routes.append(route_data)

    return routes


def generate_frontend_route_uid(surface_id: str, route: str) -> str:
    """
    Generate unique identifier for frontend routes
    Format: {SURFACE_ID}:ROUTE:{ROUTE_NAME}
    """
    # Clean route for UID generation
    clean_route = route.replace('/', '_').strip('_')
    if not clean_route:
        clean_route = 'home'

    uid = f"{surface_id}:ROUTE:{clean_route}"
    return uid


def enhance_routes_with_metadata(routes: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Enhance routes with additional metadata and UIDs
    """
    enhanced_routes = []

    for route in routes:
        # Generate unique identifier
        op_uid = generate_frontend_route_uid(route['surface_id'], route['route'])

        # Add metadata
        enhanced_route = {
            **route,
            'op_uid': op_uid,
            'service_hint': route.get('service_hint', ''),
            'is_from_code': 'true',
            'extracted_at': datetime.now().isoformat()
        }

        enhanced_routes.append(enhanced_route)

    return enhanced_routes


def write_frontend_routes_csv(routes: List[Dict[str, Any]], output_file: str):
    """
    Write frontend routes data to CSV file
    """
    os.makedirs(os.path.dirname(output_file), exist_ok=True)

    fieldnames = [
        'op_uid', 'surface_id', 'route', 'component_name', 'component_type',
        'app_type', 'router_type', 'navigation_type', 'service_hint',
        'source_file', 'file_type', 'is_from_code', 'extracted_at'
    ]

    with open(output_file, 'w', newline='', encoding='utf-8') as csvfile:
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        writer.writeheader()

        for route in routes:
            writer.writerow(route)


def main():
    """
    Main execution function for frontend routes extraction
    PHASE 1.11 to 1.13: Complete frontend routes extraction pipeline
    """
    print("=== PHASE 1.11 to 1.13: Frontend Routes Extractor ===")
    print("Starting comprehensive frontend routes extraction...")

    all_routes = []

    # PHASE 1.12: Extract from Expo apps
    expo_apps = discover_expo_apps()
    print(f"PHASE 1.12: Found {len(expo_apps)} Expo applications")

    for app_name in expo_apps:
        app_routes = extract_routes_from_expo_app(app_name)
        all_routes.extend(app_routes)
        print(f"  ✓ {app_name}: {len(app_routes)} routes")

    # PHASE 1.13: Extract from Next.js apps
    nextjs_apps = discover_nextjs_apps()
    print(f"PHASE 1.13: Found {len(nextjs_apps)} Next.js applications")

    for app_path in nextjs_apps:
        app_routes = extract_routes_from_nextjs_app(app_path)
        all_routes.extend(app_routes)
        print(f"  ✓ {app_path}: {len(app_routes)} routes")

    # Enhance routes with metadata and UIDs
    enhanced_routes = enhance_routes_with_metadata(all_routes)

    # Write to CSV
    os.makedirs("reports/extract", exist_ok=True)
    output_file = "reports/extract/routes_frontend_raw.csv"

    write_frontend_routes_csv(enhanced_routes, output_file)

    # Summary
    print("
=== Frontend Routes Extraction Complete ===")
    print(f"Total routes extracted: {len(enhanced_routes)}")
    print(f"Expo routes: {len([r for r in enhanced_routes if r.get('app_type') == 'expo'])}")
    print(f"Next.js routes: {len([r for r in enhanced_routes if r.get('app_type') == 'nextjs'])}")
    print(f"Output file: {output_file}")

    # Show sample routes
    if enhanced_routes:
        print("
Sample routes extracted:"        for i, route in enumerate(enhanced_routes[:3], 1):
            print(f"  {i}. {route['op_uid']}")

    return enhanced_routes


if __name__ == "__main__":
    main()