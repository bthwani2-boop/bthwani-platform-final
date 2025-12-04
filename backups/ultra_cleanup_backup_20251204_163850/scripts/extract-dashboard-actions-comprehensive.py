#!/usr/bin/env python3
"""
Comprehensive Dashboard Actions Extractor - PHASE 1
Extracts dashboard actions, buttons, filters, and UI operations
"""

import os
import re
import csv
import glob
from datetime import datetime
from pathlib import Path

def find_all_ui_files():
    """Find all UI files that might contain dashboard actions"""
    ui_files = []

    # Direct search in known directories
    search_dirs = [
        "apps/app-user/src",
        "apps/app-partner/src",
        "apps/app-captain/src",
        "apps/app-field/src",
        "dashboards"
    ]

    extensions = ['ts', 'tsx', 'js', 'jsx']

    for search_dir in search_dirs:
        if os.path.exists(search_dir):
            for root, dirs, files in os.walk(search_dir):
                for file in files:
                    if any(file.endswith(f'.{ext}') for ext in extensions):
                        ui_files.append(os.path.join(root, file))

    # Additional search for any UI files in apps (excluding node_modules)
    for search_dir in search_dirs:
        if os.path.exists(search_dir):
            for root, dirs, files in os.walk(search_dir):
                # Skip node_modules and other unwanted directories
                dirs[:] = [d for d in dirs if d not in ['node_modules', '.git', 'dist', 'build', '__pycache__']]

                for file in files:
                    if any(file.endswith(f'.{ext}') for ext in extensions):
                        full_path = os.path.join(root, file)
                        # Additional filter to avoid common unwanted files
                        if not any(skip in full_path for skip in ['node_modules', '/dist/', '/build/', '/.git/']):
                            ui_files.append(full_path)

    # Remove duplicates while preserving order
    seen = set()
    unique_files = []
    for file in ui_files:
        if file not in seen:
            seen.add(file)
            unique_files.append(file)

    return unique_files

def extract_ui_actions(content, file_path):
    """Extract UI actions from React/Expo components"""
    actions = []

    # Common action patterns in React
    action_patterns = [
        # Button components
        r'<Button[^>]*onPress=\{[^}]*\}([^>]*)>.*?\{([^}]+)\}',
        r'<TouchableOpacity[^>]*onPress=\{[^}]*\}([^>]*)>.*?\{([^}]+)\}',
        r'<Pressable[^>]*onPress=\{[^}]*\}([^>]*)>.*?\{([^}]+)\}',

        # onPress handlers
        r'onPress\s*=\s*\{([^}]+)\}',

        # Function calls that might be actions
        r'const\s+(\w+)\s*=\s*\(\)\s*=>\s*\{',
        r'function\s+(\w+)\s*\([^)]*\)\s*\{',

        # Filter and search actions
        r'onFilter|onSearch|onSort|onRefresh',

        # Modal and dialog actions
        r'onOpen|onClose|onSubmit|onCancel',

        # Navigation actions
        r'navigate\(|push\(|goBack\(',
    ]

    lines = content.split('\n')

    for line_num, line in enumerate(lines, 1):
        line = line.strip()

        for pattern in action_patterns:
            matches = re.findall(pattern, line, re.IGNORECASE | re.MULTILINE | re.DOTALL)
            for match in matches:
                action_name = match if isinstance(match, str) else str(match)

                # Clean action name
                action_name = action_name.strip('\'"(){}')

                if action_name and len(action_name) > 2 and not action_name.startswith('http'):
                    # Determine action type
                    action_type = determine_action_type(line, action_name)

                    # Determine hub/dashboard
                    hub_id = determine_hub_from_path(file_path)

                    # Generate op_uid
                    op_uid = f"DASH:{hub_id}:ACTION:{action_name}"

                    action_record = {
                        'op_uid': op_uid,
                        'hub_id': hub_id,
                        'tab_id': determine_tab_from_content(content),
                        'action_id': action_name,
                        'label': extract_label_from_content(content, action_name),
                        'type': action_type,
                        'related_service': determine_related_service(file_path, content),
                        'source_file': file_path.replace('\\', '/'),
                        'is_from_ui': 'true',
                        'extracted_at': datetime.now().isoformat()
                    }

                    actions.append(action_record)

    return actions

def determine_action_type(line, action_name):
    """Determine the type of UI action"""
    line_lower = line.lower()

    if 'button' in line_lower or 'pressable' in line_lower or 'touchable' in line_lower:
        return 'button'
    elif 'filter' in action_name.lower() or 'onfilter' in line_lower:
        return 'filter'
    elif 'search' in action_name.lower() or 'onsearch' in line_lower:
        return 'search'
    elif 'sort' in action_name.lower() or 'onsort' in line_lower:
        return 'sort'
    elif 'modal' in line_lower or 'dialog' in line_lower or 'popup' in line_lower:
        return 'modal'
    elif 'navigate' in line_lower or 'push' in line_lower:
        return 'navigation'
    elif 'submit' in action_name.lower() or 'onsubmit' in line_lower:
        return 'submit'
    elif 'refresh' in action_name.lower() or 'onrefresh' in line_lower:
        return 'refresh'
    else:
        return 'action'

def determine_hub_from_path(file_path):
    """Determine hub/dashboard from file path"""
    path_parts = Path(file_path).parts

    # Check for specific dashboard types
    if 'app-user' in path_parts:
        return 'APP-USER'
    elif 'app-partner' in path_parts:
        return 'APP-PARTNER'
    elif 'app-captain' in path_parts:
        return 'APP-CAPTAIN'
    elif 'app-field' in path_parts:
        return 'APP-FIELD'
    elif 'dash-admin' in file_path:
        return 'DASH-ADMIN'
    elif 'dash-ops' in file_path:
        return 'DASH-OPS'
    elif 'dash-fin' in file_path:
        return 'DASH-FIN'
    elif 'dash-hr' in file_path:
        return 'DASH-HR'
    else:
        return 'GENERAL'

def determine_tab_from_content(content):
    """Try to determine which tab this action belongs to"""
    # Look for tab-related keywords
    tab_indicators = [
        'orders', 'customers', 'drivers', 'captains', 'partners',
        'finance', 'payments', 'settlements', 'ledger',
        'hr', 'employees', 'payroll', 'attendance',
        'operations', 'monitoring', 'support'
    ]

    content_lower = content.lower()

    for tab in tab_indicators:
        if tab in content_lower:
            return tab.upper()

    return 'GENERAL'

def extract_label_from_content(content, action_name):
    """Extract human-readable label for the action"""
    # Look for text props near the action
    lines = content.split('\n')

    for line in lines:
        if action_name in line:
            # Look for title, label, or text props
            label_match = re.search(r'title\s*=\s*[\'"]([^\'"]+)[\'"]', line, re.IGNORECASE)
            if label_match:
                return label_match.group(1)

            label_match = re.search(r'label\s*=\s*[\'"]([^\'"]+)[\'"]', line, re.IGNORECASE)
            if label_match:
                return label_match.group(1)

            label_match = re.search(r'text\s*=\s*[\'"]([^\'"]+)[\'"]', line, re.IGNORECASE)
            if label_match:
                return label_match.group(1)

    # Fallback: convert action_name to readable label
    return action_name.replace('_', ' ').replace('on', '').strip().title()

def determine_related_service(file_path, content):
    """Determine which service this action is related to"""
    # Check file path for service hints
    path_lower = file_path.lower()
    content_lower = content.lower()

    service_mappings = {
        'order': 'DSH',
        'customer': 'DSH',
        'captain': 'DSH',
        'partner': 'DSH',
        'driver': 'DSH',
        'payment': 'WLT',
        'wallet': 'WLT',
        'settlement': 'WLT',
        'finance': 'FIN',
        'ledger': 'FIN',
        'employee': 'HR',
        'payroll': 'HR',
        'attendance': 'HR',
        'arbitration': 'ARB',
        'booking': 'ARB',
        'notification': 'SND'
    }

    for keyword, service in service_mappings.items():
        if keyword in path_lower or keyword in content_lower:
            return service

    return 'GENERAL'

def remove_duplicates(actions):
    """Remove duplicate actions based on op_uid"""
    seen = set()
    unique_actions = []

    for action in actions:
        op_uid = action['op_uid']
        if op_uid not in seen:
            seen.add(op_uid)
            unique_actions.append(action)

    return unique_actions

def main():
    print("Starting comprehensive dashboard actions extraction...")

    # Find all UI files
    ui_files = find_all_ui_files()
    print(f"Found {len(ui_files)} UI files to analyze")

    all_actions = []

    # Process each UI file
    for i, ui_file in enumerate(ui_files, 1):
        print(f"Processing {i}/{len(ui_files)}: {os.path.basename(ui_file)}")

        try:
            with open(ui_file, 'r', encoding='utf-8', errors='ignore') as f:
                content = f.read()

            actions = extract_ui_actions(content, ui_file)
            all_actions.extend(actions)

            if actions:
                print(f"  OK: Extracted {len(actions)} actions")

        except Exception as e:
            print(f"  ERROR: {e}")

    # Remove duplicates
    unique_actions = remove_duplicates(all_actions)
    print(f"\nTotal unique actions extracted: {len(unique_actions)} (from {len(all_actions)} raw actions)")

    if unique_actions:
        # Create reports directory
        os.makedirs("reports/extract", exist_ok=True)

        # Write to CSV
        output_file = "reports/extract/dash_actions_raw.csv"
        fieldnames = ['op_uid', 'hub_id', 'tab_id', 'action_id', 'label', 'type', 'related_service', 'source_file', 'is_from_ui', 'extracted_at']

        with open(output_file, 'w', newline='', encoding='utf-8') as csvfile:
            writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(unique_actions)

        print(f"Actions written to {output_file}")

        # Update master file
        master_file = "registry/master/Master_DASH_ACTIONS.csv"
        with open(master_file, 'w', newline='', encoding='utf-8') as csvfile:
            writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(unique_actions)

        print(f"Master file updated: {master_file}")

        # Statistics
        hubs = set(action['hub_id'] for action in unique_actions)
        types = set(action['type'] for action in unique_actions)
        services = set(action['related_service'] for action in unique_actions)

        print("\nDashboard Actions Statistics:")
        print(f"  Hubs: {len(hubs)} - {sorted(hubs)}")
        print(f"  Action Types: {sorted(types)}")
        print(f"  Related Services: {len(services)} - {sorted(services)}")

        # Most common action types
        type_counts = {}
        for action in unique_actions:
            action_type = action['type']
            type_counts[action_type] = type_counts.get(action_type, 0) + 1

        print(f"  Action Type Distribution: {type_counts}")

    else:
        print("No dashboard actions extracted!")

if __name__ == "__main__":
    main()
