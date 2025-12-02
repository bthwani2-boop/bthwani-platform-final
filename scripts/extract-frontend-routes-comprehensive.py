#!/usr/bin/env python3
"""
Comprehensive Frontend Routes Extractor - Enhanced Version
Extracts navigation patterns and routes from Expo and Next.js applications
"""

import os
import re
import csv
import glob
from datetime import datetime
from pathlib import Path

def find_all_ui_files():
    """Find all UI files that might contain dashboard actions with enhanced filtering"""
    ui_files = []

    # Direct search in known directories with better filtering
    search_dirs = [
        "apps/app-user/src",
        "apps/app-partner/src",
        "apps/app-captain/src",
        "apps/app-field/src",
    ]

    extensions = ['ts', 'tsx', 'js', 'jsx']

    for search_dir in search_dirs:
        if os.path.exists(search_dir):
            for root, dirs, files in os.walk(search_dir):
                # Enhanced filtering
                dirs[:] = [d for d in dirs if d not in [
                    'node_modules', '.git', 'dist', 'build', '__pycache__',
                    'android', 'ios', '.expo', '.expo-shared'
                ]]

                for file in files:
                    if any(file.endswith(f'.{ext}') for ext in extensions):
                        full_path = os.path.join(root, file)
                        # Additional filtering
                        if not any(skip in full_path for skip in [
                            '/node_modules/', '/dist/', '/build/', '/.git/',
                            '/android/', '/ios/', '/.expo/', '/assets/'
                        ]):
                            ui_files.append(full_path)

    # Remove duplicates while preserving order
    seen = set()
    unique_files = []
    for file in ui_files:
        if file not in seen:
            seen.add(file)
            unique_files.append(file)

    print(f"Found {len(unique_files)} UI files after filtering")
    return unique_files

def extract_ui_actions(content, file_path):
    """Extract UI actions from React/Expo components with enhanced patterns"""
    actions = []

    # Enhanced action patterns
    action_patterns = [
        # Navigation patterns
        r'navigate\s*\(\s*[\'"]([^\'"]+)[\'"]',
        r'push\s*\(\s*[\'"]([^\'"]+)[\'"]',
        r'reset\s*\(\s*\{\s*index\s*:\s*\d+,\s*routes\s*:\s*\[([^\]]+)\]',
        r'createStackNavigator\s*\(\s*\{([^}]+)\}',
        r'createBottomTabNavigator\s*\(\s*\{([^}]+)\}',
        r'createDrawerNavigator\s*\(\s*\{([^}]+)\}',

        # Screen registration patterns
        r'Screen\s*\.\s*name\s*[:=]\s*[\'"]([^\'"]+)[\'"]',
        r'name\s*[:=]\s*[\'"]([^\'"]+)[\'"]\s*,\s*component',

        # Route parameters
        r'route\.params\.(\w+)',
        r'getParam\s*\(\s*[\'"]([^\'"]+)[\'"]',

        # Button and pressable patterns
        r'onPress\s*=\s*\{([^}]+)\}',
        r'onPress\s*:\s*\(\)\s*=>\s*\{',

        # Function definitions that might be actions
        r'const\s+(\w+)\s*=\s*\(\)\s*=>\s*\{',
        r'function\s+(\w+)\s*\([^)]*\)\s*\{',
    ]

    lines = content.split('\n')

    for line_num, line in enumerate(lines, 1):
        line = line.strip()

        # Skip comments and empty lines
        if line.startswith('//') or line.startswith('/*') or not line:
            continue

        for pattern in action_patterns:
            matches = re.findall(pattern, line, re.IGNORECASE | re.MULTILINE | re.DOTALL)
            for match in matches:
                action_name = match.strip() if isinstance(match, str) else str(match)
                action_name = action_name.strip('\'"(){}')

                if action_name and len(action_name) > 1 and not action_name.startswith('http'):
                    # Clean action name
                    action_name = re.sub(r'[^\w\-_]', '', action_name)

                    if action_name:
                        # Determine action type
                        action_type = determine_action_type_enhanced(line, action_name)

                        # Determine hub/dashboard
                        hub_id = determine_hub_from_path_enhanced(file_path)

                        # Generate op_uid
                        op_uid = f"{hub_id}:ROUTE:{action_name}"

                        # Extract screen component name from file
                        screen_component = extract_screen_component_enhanced(file_path)

                        action_record = {
                            'op_uid': op_uid,
                            'surface_id': hub_id,
                            'route': action_name,
                            'screen_component': screen_component,
                            'params': extract_route_params_enhanced(content, action_name),
                            'service_hint': extract_service_hint_enhanced(content),
                            'app_type': 'expo',
                            'source_file': file_path.replace('\\', '/'),
                            'is_from_code': 'true',
                            'extracted_at': datetime.now().isoformat()
                        }

                        actions.append(action_record)

    return actions

def determine_action_type_enhanced(line, action_name):
    """Enhanced action type determination"""
    line_lower = line.lower()

    if 'navigate' in line_lower or 'push' in line_lower:
        return 'navigation'
    elif 'screen' in line_lower and 'name' in line_lower:
        return 'screen'
    elif 'tab' in line_lower or 'bottom' in line_lower:
        return 'tab'
    elif 'drawer' in line_lower:
        return 'drawer'
    elif 'stack' in line_lower:
        return 'stack'
    elif 'modal' in line_lower:
        return 'modal'
    elif 'button' in line_lower or 'pressable' in line_lower or 'touchable' in line_lower:
        return 'button'
    elif 'onpress' in line_lower:
        return 'press_handler'
    else:
        return 'route'

def determine_hub_from_path_enhanced(file_path):
    """Enhanced hub determination from file path"""
    path_parts = Path(file_path).parts

    # Check for specific app types
    if 'app-user' in path_parts:
        return 'USER'
    elif 'app-partner' in path_parts:
        return 'PARTNER'
    elif 'app-captain' in path_parts:
        return 'CAPTAIN'
    elif 'app-field' in path_parts:
        return 'FIELD'
    else:
        return 'GENERAL'

def extract_screen_component_enhanced(file_path):
    """Enhanced screen component extraction"""
    filename = Path(file_path).stem

    # Remove common suffixes
    suffixes = ['Screen', 'Page', 'Component', 'Container', 'View', 'Tab']
    for suffix in suffixes:
        if filename.endswith(suffix):
            filename = filename[:-len(suffix)]
            break

    return filename

def extract_route_params_enhanced(content, route_name):
    """Enhanced route parameters extraction"""
    params = []

    # Look for parameter usage near route
    lines = content.split('\n')

    for line in lines:
        if route_name in line:
            # Look for object destructuring
            param_match = re.search(r'\{([^}]+)\}', line)
            if param_match:
                param_str = param_match.group(1)
                # Extract individual parameters
                param_parts = [p.strip() for p in param_str.split(',')]
                for param in param_parts:
                    param = param.strip()
                    if param and ':' not in param:  # Simple parameter name
                        params.append(param)

    return ','.join(params[:5]) if params else ''

def extract_service_hint_enhanced(content):
    """Enhanced service hint extraction"""
    services_found = []
    content_lower = content.lower()

    service_keywords = {
        'AMN': ['amn', 'captain', 'driver', 'passenger'],
        'ARB': ['arb', 'booking', 'arbitration'],
        'DSH': ['dsh', 'delivery', 'order', 'customer', 'captain', 'partner'],
        'WLT': ['wlt', 'wallet', 'payment', 'settlement'],
        'KNZ': ['knz', 'marketplace', 'listing'],
        'HR': ['hr', 'employee', 'payroll', 'attendance'],
        'FIN': ['fin', 'finance', 'ledger']
    }

    for service, keywords in service_keywords.items():
        for keyword in keywords:
            if keyword in content_lower:
                if service not in services_found:
                    services_found.append(service)
                break

    return ','.join(services_found[:3]) if services_found else ''

def remove_duplicates_enhanced(actions):
    """Enhanced duplicate removal with validation"""
    seen = set()
    unique_actions = []

    for action in actions:
        op_uid = action['op_uid']
        if op_uid not in seen:
            seen.add(op_uid)
            unique_actions.append(action)
        else:
            print(f"Duplicate op_uid removed: {op_uid}")

    return unique_actions

def main():
    print("=== STARTING COMPREHENSIVE FRONTEND ROUTES EXTRACTION ===")

    # Find all UI files
    ui_files = find_all_ui_files()

    if not ui_files:
        print("ERROR: No UI files found")
        return

    all_actions = []
    processed_files = 0
    total_actions = 0

    # Process each UI file
    for i, ui_file in enumerate(ui_files, 1):
        print(f"Processing {i}/{len(ui_files)}: {os.path.basename(ui_file)}")

        try:
            with open(ui_file, 'r', encoding='utf-8', errors='ignore') as f:
                content = f.read()

            actions = extract_ui_actions(content, ui_file)

            if actions:
                all_actions.extend(actions)
                total_actions += len(actions)
                processed_files += 1
                print(f"  OK: Extracted {len(actions)} actions")

        except Exception as e:
            print(f"  ERROR processing {ui_file}: {e}")

    print(f"Processed {processed_files}/{len(ui_files)} files, extracted {total_actions} total actions")

    # Remove duplicates
    unique_actions = remove_duplicates_enhanced(all_actions)
    print(f"After deduplication: {len(unique_actions)} unique actions")

    if unique_actions:
        # Create reports directory
        os.makedirs("reports/extract", exist_ok=True)

        # Write to CSV with validation
        output_file = "reports/extract/routes_frontend_raw.csv"
        fieldnames = ['op_uid', 'surface_id', 'route', 'screen_component', 'params', 'service_hint', 'app_type', 'source_file', 'is_from_code', 'extracted_at']

        try:
            with open(output_file, 'w', newline='', encoding='utf-8') as csvfile:
                writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
                writer.writeheader()
                writer.writerows(unique_actions)

            print(f"Successfully wrote {len(unique_actions)} routes to {output_file}")

            # Validate file
            with open(output_file, 'r', encoding='utf-8') as f:
                lines = f.readlines()
                expected_lines = len(unique_actions) + 1
                if len(lines) == expected_lines:
                    print("File integrity validated")
                else:
                    print(f"WARNING: Expected {expected_lines} lines, got {len(lines)}")

        except Exception as e:
            print(f"ERROR writing to CSV: {e}")
            return

        # Update master file
        master_file = "registry/master/Master_ROUTES_FRONTEND.csv"
        try:
            with open(master_file, 'w', newline='', encoding='utf-8') as csvfile:
                writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
                writer.writeheader()
                writer.writerows(unique_actions)

            print(f"Master file updated: {master_file}")

        except Exception as e:
            print(f"ERROR updating master file: {e}")
            return

        # Comprehensive statistics
        surfaces = set(action['surface_id'] for action in unique_actions)
        app_types = set(action['app_type'] for action in unique_actions)
        action_types = set()

        for action in unique_actions:
            # Extract action type from op_uid or determine from other fields
            if 'ROUTE' in action['op_uid']:
                action_types.add('route')
            else:
                action_types.add('action')

        routes_with_services = sum(1 for action in unique_actions if action['service_hint'])
        routes_with_params = sum(1 for action in unique_actions if action['params'])

        print("
=== EXTRACTION STATISTICS ===")
        print(f"Total Routes: {len(unique_actions)}")
        print(f"Surfaces: {len(surfaces)} - {sorted(surfaces)}")
        print(f"App Types: {sorted(app_types)}")
        print(f"Action Types: {sorted(action_types)}")
        print(f"Routes with Service Hints: {routes_with_services}")
        print(f"Routes with Parameters: {routes_with_params}")

        if len(unique_actions) < 100:
            print("WARNING: Very low number of routes extracted. May indicate extraction issues.")

    else:
        print("ERROR: No routes extracted!")

    print("=== FRONTEND ROUTES EXTRACTION COMPLETED ===")

if __name__ == "__main__":
    main()
