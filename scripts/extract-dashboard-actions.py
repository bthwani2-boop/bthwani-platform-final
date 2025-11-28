#!/usr/bin/env python3
"""
Dashboard Actions Extractor - Phase 1.14
Extracts all actions from dashboard pages and components
Comprehensive automated inventory for 100% accuracy
"""

import os
import re
import csv
import glob
from datetime import datetime
from typing import List, Dict, Any


def discover_dashboard_pages() -> List[str]:
    """
    PHASE 1.15: Discover all dashboard page files
    Scans dashboards directory for component and page files
    """
    dashboard_files = []

    # Primary patterns: dashboards/**/*.tsx
    primary_patterns = [
        "dashboards/**/*.tsx",
        "dashboards/**/*.ts",
        "dashboards/**/*.jsx",
        "dashboards/**/*.js"
    ]

    for pattern in primary_patterns:
        files = glob.glob(pattern, recursive=True)
        dashboard_files.extend(files)

    # Filter out test files, node_modules, and common non-dashboard files
    filtered_files = []
    for file_path in dashboard_files:
        if ('node_modules' not in file_path and
            'dist' not in file_path and
            'build' not in file_path and
            not file_path.endswith('.test.tsx') and
            not file_path.endswith('.test.ts') and
            not file_path.endswith('.spec.tsx') and
            not file_path.endswith('.spec.ts') and
            os.path.isfile(file_path)):
            filtered_files.append(file_path)

    return filtered_files


def extract_dashboard_metadata(file_path: str) -> Dict[str, Any]:
    """
    PHASE 1.15: Extract dashboard metadata from file path and content
    Determines hub, tab, and component type
    """
    metadata = {
        'file_path': file_path,
        'hub': 'UNKNOWN',
        'tab': 'UNKNOWN',
        'component_type': 'UNKNOWN',
        'valid': False
    }

    # Extract hub from path (e.g., dashboards/admin/... -> ADMIN)
    if '/admin/' in file_path:
        metadata['hub'] = 'ADMIN'
    elif '/ops/' in file_path:
        metadata['hub'] = 'OPS'
    elif '/finance/' in file_path:
        metadata['hub'] = 'FINANCE'
    elif '/hr/' in file_path:
        metadata['hub'] = 'HR'
    elif '/partner/' in file_path:
        metadata['hub'] = 'PARTNER'
    elif '/bi/' in file_path:
        metadata['hub'] = 'BI'

    # Extract tab from path or filename
    path_parts = file_path.split('/')
    filename = os.path.basename(file_path).replace('.tsx', '').replace('.ts', '').replace('.jsx', '').replace('.js', '')

    # Common tab patterns
    if 'user' in filename.lower() or 'users' in filename.lower():
        metadata['tab'] = 'USERS'
    elif 'transaction' in filename.lower() or 'payment' in filename.lower():
        metadata['tab'] = 'TRANSACTIONS'
    elif 'report' in filename.lower():
        metadata['tab'] = 'REPORTS'
    elif 'dashboard' in filename.lower():
        metadata['tab'] = 'DASHBOARD'
    elif 'setting' in filename.lower():
        metadata['tab'] = 'SETTINGS'
    else:
        metadata['tab'] = filename.upper()

    # Determine component type
    try:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()

        if 'export default' in content or 'export const' in content:
            metadata['component_type'] = 'page'
        elif 'Button' in content or 'onClick' in content:
            metadata['component_type'] = 'component'
        else:
            metadata['component_type'] = 'utility'

        metadata['valid'] = True

    except Exception as e:
        metadata['error'] = f"Could not read file: {str(e)}"

    return metadata


def extract_button_actions(file_path: str, hub: str, tab: str) -> List[Dict[str, Any]]:
    """
    PHASE 1.16: Extract button actions from dashboard files
    Identifies Button components and onClick handlers
    """
    actions = []

    try:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()

        # Find Button components with various patterns
        button_patterns = [
            r'<Button[^>]*onClick\s*=\s*{(.*?)}\s*[^>]*>(.*?)</Button>',
            r'<Button[^>]*onClick\s*=\s*{\s*([^}]+)\s*}[^>]*>(.*?)</Button>',
            r'Button\(\s*{\s*onClick:\s*([^,}]+).*?children:\s*([^}]+)',
        ]

        for pattern in button_patterns:
            matches = re.findall(pattern, content, re.DOTALL | re.MULTILINE)
            for match in matches:
                onClick_handler, button_text = match

                # Clean button text
                clean_text = re.sub(r'<[^>]+>', '', button_text).strip()
                if not clean_text:
                    clean_text = "Button"

                action_data = {
                    'hub': hub,
                    'tab': tab,
                    'action_type': 'button',
                    'label': clean_text,
                    'handler': onClick_handler.strip(),
                    'source_file': file_path.replace('\\', '/'),
                    'component_type': 'Button'
                }
                actions.append(action_data)

    except Exception as e:
        print(f"Error extracting buttons from {file_path}: {str(e)}")

    return actions


def extract_form_actions(file_path: str, hub: str, tab: str) -> List[Dict[str, Any]]:
    """
    PHASE 1.16: Extract form submission actions
    Identifies form onSubmit handlers and submit buttons
    """
    actions = []

    try:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()

        # Find form onSubmit patterns
        form_patterns = [
            r'<form[^>]*onSubmit\s*=\s*{(.*?)}[^>]*>',
            r'onSubmit\s*=\s*{\s*([^}]+)\s*}',
        ]

        for pattern in form_patterns:
            matches = re.findall(pattern, content, re.DOTALL | re.MULTILINE)
            for match in matches:
                submit_handler = match.strip()

                action_data = {
                    'hub': hub,
                    'tab': tab,
                    'action_type': 'form_submit',
                    'label': 'Submit Form',
                    'handler': submit_handler,
                    'source_file': file_path.replace('\\', '/'),
                    'component_type': 'Form'
                }
                actions.append(action_data)

        # Find submit type buttons
        submit_patterns = [
            r'<button[^>]*type\s*=\s*["\']submit["\'][^>]*>(.*?)</button>',
            r'type\s*:\s*["\']submit["\']',
        ]

        for pattern in submit_patterns:
            matches = re.findall(pattern, content, re.DOTALL | re.MULTILINE)
            for match in matches:
                button_text = re.sub(r'<[^>]+>', '', match).strip() or "Submit"

                action_data = {
                    'hub': hub,
                    'tab': tab,
                    'action_type': 'submit_button',
                    'label': button_text,
                    'handler': 'form.submit()',
                    'source_file': file_path.replace('\\', '/'),
                    'component_type': 'Button'
                }
                actions.append(action_data)

    except Exception as e:
        print(f"Error extracting forms from {file_path}: {str(e)}")

    return actions


def extract_menu_actions(file_path: str, hub: str, tab: str) -> List[Dict[str, Any]]:
    """
    PHASE 1.16: Extract dropdown menu and select actions
    Identifies menu items and selection handlers
    """
    actions = []

    try:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()

        # Find dropdown/select components
        menu_patterns = [
            r'<Select[^>]*onValueChange\s*=\s*{(.*?)}[^>]*>',
            r'onValueChange\s*=\s*{\s*([^}]+)\s*}',
            r'<DropdownMenu[^>]*>',
            r'<Menu[^>]*onSelect\s*=\s*{(.*?)}[^>]*>',
        ]

        for pattern in menu_patterns:
            matches = re.findall(pattern, content, re.DOTALL | re.MULTILINE)
            for match in matches:
                handler = match.strip() if match else 'unknown'

                action_data = {
                    'hub': hub,
                    'tab': tab,
                    'action_type': 'menu_select',
                    'label': 'Menu Selection',
                    'handler': handler,
                    'source_file': file_path.replace('\\', '/'),
                    'component_type': 'Menu/Select'
                }
                actions.append(action_data)

    except Exception as e:
        print(f"Error extracting menus from {file_path}: {str(e)}")

    return actions


def extract_actions_from_file(file_path: str, hub: str, tab: str) -> List[Dict[str, Any]]:
    """
    PHASE 1.16: Extract all action types from a dashboard file
    Combines button, form, and menu actions
    """
    all_actions = []

    # Extract different action types
    button_actions = extract_button_actions(file_path, hub, tab)
    form_actions = extract_form_actions(file_path, hub, tab)
    menu_actions = extract_menu_actions(file_path, hub, tab)

    all_actions.extend(button_actions)
    all_actions.extend(form_actions)
    all_actions.extend(menu_actions)

    return all_actions


def generate_dashboard_action_uid(hub: str, tab: str, action_type: str, label: str) -> str:
    """
    Generate unique identifier for dashboard actions
    Format: {HUB}:{TAB}:{ACTION_TYPE}:{LABEL}
    """
    # Clean label for UID generation
    clean_label = re.sub(r'[^\w]', '_', label).strip('_').upper()
    if not clean_label:
        clean_label = 'ACTION'

    uid = f"{hub}:{tab}:{action_type.upper()}:{clean_label}"
    return uid


def extract_service_hint_from_handler(handler: str) -> str:
    """
    Extract service hint from handler function name
    """
    # Look for service-related keywords in handler
    service_patterns = [
        r'(\w+)Service\.',
        r'api\.(\w+)',
        r'(\w+)\.create',
        r'(\w+)\.update',
        r'(\w+)\.delete',
        r'(\w+)\.get',
    ]

    for pattern in service_patterns:
        match = re.search(pattern, handler, re.IGNORECASE)
        if match:
            return match.group(1).upper()

    return 'UNKNOWN'


def enhance_actions_with_metadata(actions: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Enhance actions with UIDs and additional metadata
    """
    enhanced_actions = []

    for action in actions:
        # Generate unique identifier
        op_uid = generate_dashboard_action_uid(
            action['hub'],
            action['tab'],
            action['action_type'],
            action['label']
        )

        # Extract service hint
        service_hint = extract_service_hint_from_handler(action['handler'])

        # Add metadata
        enhanced_action = {
            **action,
            'op_uid': op_uid,
            'related_service': service_hint,
            'is_from_ui': 'true',
            'extracted_at': datetime.now().isoformat()
        }

        enhanced_actions.append(enhanced_action)

    return enhanced_actions


def write_dashboard_actions_csv(actions: List[Dict[str, Any]], output_file: str):
    """
    Write dashboard actions data to CSV file
    """
    os.makedirs(os.path.dirname(output_file), exist_ok=True)

    fieldnames = [
        'op_uid', 'hub', 'tab', 'action_type', 'label', 'handler',
        'related_service', 'source_file', 'component_type', 'is_from_ui', 'extracted_at'
    ]

    with open(output_file, 'w', newline='', encoding='utf-8') as csvfile:
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        writer.writeheader()

        for action in actions:
            writer.writerow(action)


def main():
    """
    Main execution function for dashboard actions extraction
    PHASE 1.14 to 1.16: Complete dashboard actions extraction pipeline
    """
    print("=== PHASE 1.14 to 1.16: Dashboard Actions Extractor ===")
    print("Starting comprehensive dashboard actions extraction...")

    # PHASE 1.15: Discover dashboard files
    dashboard_files = discover_dashboard_pages()
    print(f"PHASE 1.15: Found {len(dashboard_files)} dashboard files")

    all_actions = []

    # PHASE 1.16: Extract actions from each file
    for file_path in dashboard_files:
        metadata = extract_dashboard_metadata(file_path)

        if metadata['valid']:
            print(f"  Analyzing: {os.path.basename(file_path)} ({metadata['hub']}:{metadata['tab']})")
            actions = extract_actions_from_file(file_path, metadata['hub'], metadata['tab'])
            all_actions.extend(actions)
            print(f"    ✓ Extracted {len(actions)} actions")
        else:
            print(f"  ⚠ Skipping invalid file: {os.path.basename(file_path)}")

    # Enhance actions with metadata and UIDs
    enhanced_actions = enhance_actions_with_metadata(all_actions)

    # Write to CSV
    os.makedirs("reports/extract", exist_ok=True)
    output_file = "reports/extract/dash_actions_raw.csv"

    write_dashboard_actions_csv(enhanced_actions, output_file)

    # Summary
    print("
=== Dashboard Actions Extraction Complete ===")
    print(f"Total actions extracted: {len(enhanced_actions)}")
    print(f"Files processed: {len([f for f in dashboard_files if extract_dashboard_metadata(f)['valid']])}")
    print(f"Output file: {output_file}")

    # Show sample actions
    if enhanced_actions:
        print("
Sample actions extracted:"        for i, action in enumerate(enhanced_actions[:3], 1):
            print(f"  {i}. {action['op_uid']}")

    return enhanced_actions


if __name__ == "__main__":
    main()