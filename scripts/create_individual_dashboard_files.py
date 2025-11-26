#!/usr/bin/env python3
"""
Script to create individual dashboard files for each hub
إنشاء ملفات منفصلة لكل لوحة تحكم
"""

import yaml
import json
import csv
from pathlib import Path
from collections import defaultdict
import re

# Dashboard hub configurations
DASHBOARD_HUBS = {
    "HUB_DASH_ADMIN": {
        "name": "Admin Dashboard",
        "name_ar": "لوحة الإدارة",
        "tags": ["DASH-ADMIN", "admin.audit", "admin.decisions", "admin.feature_flags", "admin.partners", "admin.runtime_vars", "admin.users"],
        "services": ["*"],
        "description": "Central governance, decisions, and SSoT Registry"
    },
    "HUB_DASH_OPS": {
        "name": "Operations Dashboard",
        "name_ar": "لوحة العمليات",
        "tags": ["DASH-OPS"],
        "services": ["DSH", "AMN", "SND"],
        "description": "Live dispatch, fleet, areas, and SLA management"
    },
    "HUB_DASH_FINANCE": {
        "name": "Finance Dashboard",
        "name_ar": "لوحة المالية",
        "tags": ["DASH-FIN"],
        "services": ["WLT"],
        "description": "Unified ledger, settlements, and bank payouts"
    },
    "HUB_DASH_SUPPORT": {
        "name": "Support Dashboard",
        "name_ar": "لوحة الدعم",
        "tags": ["DASH-SUPPORT"],
        "services": ["DSH", "AMN", "ARB", "ESF", "MRF"],
        "description": "Ticket management, conversations, and knowledge base"
    },
    "HUB_DASH_MARKETING": {
        "name": "Marketing Dashboard",
        "name_ar": "لوحة التسويق",
        "tags": ["DASH-MKT"],
        "services": ["KNZ", "DSH"],
        "description": "Campaigns, channels, creative assets, and offers"
    },
    "HUB_DASH_HR": {
        "name": "HR Dashboard",
        "name_ar": "لوحة الموارد البشرية",
        "tags": ["DASH-HR"],
        "services": ["*"],
        "description": "Employee management, attendance, payroll, and performance"
    },
    "HUB_DASH_OBSERVABILITY": {
        "name": "Observability Dashboard",
        "name_ar": "لوحة المراقبة",
        "tags": [],  # No specific tags yet
        "services": ["*"],
        "description": "System health, alerts, tracing, and logs"
    },
    "HUB_DASH_SECURITY": {
        "name": "Security Dashboard",
        "name_ar": "لوحة الأمن",
        "tags": [],  # No specific tags yet
        "services": ["WLT", "ESF", "MRF", "ARB"],
        "description": "RBAC/ABAC, MFA, keys & secrets, and data protection"
    },
    "HUB_DASH_DATA": {
        "name": "Data & Analytics Dashboard",
        "name_ar": "لوحة البيانات والتحليلات",
        "tags": ["DASH-BI", "APP-DASHBI"],
        "services": ["*"],
        "description": "Entities, warehouses, queries, reports, and business intelligence"
    },
    "HUB_DASH_DEVELOPER": {
        "name": "Developer Dashboard",
        "name_ar": "لوحة المطورين",
        "tags": [],  # No specific tags yet
        "services": ["*"],
        "description": "OpenAPI specs, API keys, and test environments"
    },
    "HUB_DASH_FLEET": {
        "name": "Fleet Dashboard",
        "name_ar": "لوحة إدارة الأسطول",
        "tags": ["DASH-FLEET"],
        "services": ["AMN", "DSH"],
        "description": "Captain management, tracking, performance, and shifts"
    },
    "HUB_DASH_PARTNER": {
        "name": "Partner Portal",
        "name_ar": "بوابة الشريك",
        "tags": ["DASH-PARTNER"],
        "services": ["DSH", "ARB"],
        "description": "Partner store management and orders"
    },
    "HUB_DASH_SSOT": {
        "name": "SSOT Viewer Dashboard",
        "name_ar": "لوحة SSoT Viewer",
        "tags": ["DASH-SSOT"],
        "services": ["*"],
        "description": "View and review SSoT Registry, decisions, and artifacts"
    },
    "HUB_DASH_SERVICES": {
        "name": "Service Consoles",
        "name_ar": "لوحات الخدمات",
        "tags": ["DASH-AMN", "DASH-ARB", "DASH-ESF", "DASH-KNZ", "DASH-KWD", "DASH-MRF", "DASH-SND", "DASH-WLT"],
        "services": ["DSH", "KNZ", "AMN", "KWD", "SND", "MRF", "ESF", "ARB", "WLT"],
        "description": "Unified service consoles for all services"
    },
    "HUB_DASH_PLATFORM": {
        "name": "Platform Management Dashboard",
        "name_ar": "لوحة إدارة المنصة",
        "tags": [],  # No specific tags yet
        "services": ["*"],
        "description": "Web, communications, integrations, infrastructure, and quality management"
    }
}

def create_individual_openapi_files(root_dir, output_dir):
    """Create individual OpenAPI files for each dashboard hub"""
    print("=" * 80)
    print("Creating individual OpenAPI files for each dashboard")
    print("=" * 80)

    # Read Master OpenAPI
    master_openapi_path = root_dir / 'oas' / 'Master_OpenAPI.yaml'
    print(f"Reading {master_openapi_path}...")
    with open(master_openapi_path, 'r', encoding='utf-8') as f:
        master_data = yaml.safe_load(f)

    # Read all service OpenAPI files
    services_dir = root_dir / 'oas' / 'services'
    service_data = {}

    if services_dir.exists():
        for service_file in services_dir.rglob('openapi.yaml'):
            service_name = service_file.parent.name.upper()
            try:
                with open(service_file, 'r', encoding='utf-8') as f:
                    service_data[service_name] = yaml.safe_load(f)
            except Exception as e:
                print(f"Warning: Could not read {service_file}: {e}")

    # Create individual files for each dashboard
    for hub_id, config in DASHBOARD_HUBS.items():
        print(f"\nCreating {hub_id} OpenAPI file...")

        # Filter paths for this dashboard
        dashboard_paths = {}
        dashboard_tags = config["tags"]

        # Check paths from Master OpenAPI
        for path, path_item in master_data.get('paths', {}).items():
            path_tags = []
            for method in ['get', 'post', 'put', 'patch', 'delete']:
                op = path_item.get(method)
                if op and 'tags' in op:
                    path_tags.extend(op['tags'])

            # Check if path belongs to this dashboard
            if any(tag in dashboard_tags for tag in path_tags):
                dashboard_paths[path] = path_item

        # Check service-specific OpenAPI files
        for service_name, svc_data in service_data.items():
            if config["services"] == ["*"] or service_name in config["services"]:
                for path, path_item in svc_data.get('paths', {}).items():
                    path_tags = []
                    for method in ['get', 'post', 'put', 'patch', 'delete']:
                        op = path_item.get(method)
                        if op and 'tags' in op:
                            path_tags.extend(op['tags'])

                    if any(tag in dashboard_tags for tag in path_tags):
                        dashboard_paths[path] = path_item

        # Create dashboard-specific OpenAPI
        dashboard_openapi = {
            'openapi': '3.0.3',
            'info': {
                'title': f'BThwani Platform - {config["name"]} APIs',
                'version': '2.0.0',
                'description': f'{config["description"]}. This contains all API operations specific to {config["name_ar"]} / {config["name"]}.',
                'contact': master_data.get('info', {}).get('contact', {})
            },
            'servers': master_data.get('servers', []),
            'tags': [
                {'name': tag, 'description': f'{tag} endpoints for {config["name"]}'}
                for tag in dashboard_tags
            ],
            'paths': dashboard_paths,
            'components': {
                'schemas': master_data.get('components', {}).get('schemas', {}),
                'parameters': master_data.get('components', {}).get('parameters', {}),
                'responses': master_data.get('components', {}).get('responses', {}),
                'securitySchemes': master_data.get('components', {}).get('securitySchemes', {})
            }
        }

        # Write individual dashboard OpenAPI file
        filename = f"{hub_id}_OpenAPI.yaml"
        output_path = output_dir / filename

        print(f"  Writing {len(dashboard_paths)} paths to {filename}...")
        with open(output_path, 'w', encoding='utf-8') as f:
            yaml.dump(dashboard_openapi, f, allow_unicode=True, sort_keys=False, default_flow_style=False)

        print(f"  ✓ Created {filename} with {len(dashboard_paths)} paths")

def create_individual_screens_files(root_dir, output_dir):
    """Create individual SCREENS_CATALOG.csv files for each dashboard"""
    print("\n" + "=" * 80)
    print("Creating individual SCREENS_CATALOG.csv files for each dashboard")
    print("=" * 80)

    # Read Master SCREENS_CATALOG.csv
    master_screens_path = root_dir / 'dashboards' / 'Master_dashboard SCREENS_CATALOG.csv'
    all_screens = []

    if master_screens_path.exists():
        with open(master_screens_path, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            headers = reader.fieldnames
            for row in reader:
                all_screens.append(row)
    else:
        print(f"Warning: {master_screens_path} not found")
        return

    # Group screens by dashboard
    dashboard_screens = defaultdict(list)

    for screen in all_screens:
        screen_id = screen.get('screen_id', '')

        # Determine dashboard based on screen_id prefix
        if screen_id.startswith('DASH_ADMIN_'):
            dashboard_screens['HUB_DASH_ADMIN'].append(screen)
        elif screen_id.startswith('DASH_OPS_'):
            dashboard_screens['HUB_DASH_OPS'].append(screen)
        elif screen_id.startswith('DASH_FIN_'):
            dashboard_screens['HUB_DASH_FINANCE'].append(screen)
        elif screen_id.startswith('DASH_SUPPORT_'):
            dashboard_screens['HUB_DASH_SUPPORT'].append(screen)
        elif screen_id.startswith('DASH_MKT_'):
            dashboard_screens['HUB_DASH_MARKETING'].append(screen)
        elif screen_id.startswith('DASH_HR_'):
            dashboard_screens['HUB_DASH_HR'].append(screen)
        elif screen_id.startswith('DASH_OBS_'):
            dashboard_screens['HUB_DASH_OBSERVABILITY'].append(screen)
        elif screen_id.startswith('DASH_SEC_'):
            dashboard_screens['HUB_DASH_SECURITY'].append(screen)
        elif screen_id.startswith('DASH_DATA_') or screen_id.startswith('DASH_BI_'):
            dashboard_screens['HUB_DASH_DATA'].append(screen)
        elif screen_id.startswith('DASH_DEV_'):
            dashboard_screens['HUB_DASH_DEVELOPER'].append(screen)
        elif screen_id.startswith('DASH_FLEET_'):
            dashboard_screens['HUB_DASH_FLEET'].append(screen)
        elif screen_id.startswith('DASH_PARTNER_'):
            dashboard_screens['HUB_DASH_PARTNER'].append(screen)
        elif screen_id.startswith('DASH_SSOT_'):
            dashboard_screens['HUB_DASH_SSOT'].append(screen)
        elif screen_id.startswith('DASH_PLATFORM_'):
            dashboard_screens['HUB_DASH_PLATFORM'].append(screen)
        elif screen_id.startswith('DASH_SRV_'):
            dashboard_screens['HUB_DASH_SERVICES'].append(screen)
        else:
            # Generic dashboard screens
            dashboard_screens['HUB_DASH_ADMIN'].append(screen)  # Default to admin

    # Create individual files
    for hub_id in DASHBOARD_HUBS.keys():
        screens = dashboard_screens.get(hub_id, [])
        filename = f"{hub_id}_SCREENS_CATALOG.csv"
        output_path = output_dir / filename

        print(f"Creating {filename} with {len(screens)} screens...")

        with open(output_path, 'w', encoding='utf-8', newline='') as f:
            if headers and screens:
                writer = csv.DictWriter(f, fieldnames=headers)
                writer.writeheader()
                writer.writerows(screens)

        print(f"  ✓ Created {filename} with {len(screens)} screens")

def create_individual_traceability_files(root_dir, output_dir):
    """Create individual TRACEABILITY.csv files for each dashboard"""
    print("\n" + "=" * 80)
    print("Creating individual TRACEABILITY.csv files for each dashboard")
    print("=" * 80)

    # Read Master TRACEABILITY.csv
    master_trace_path = root_dir / 'dashboards' / 'Master_dashboard TRACEABILITY.csv'
    all_traces = []

    if master_trace_path.exists():
        with open(master_trace_path, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            headers = reader.fieldnames
            for row in reader:
                all_traces.append(row)
    else:
        print(f"Warning: {master_trace_path} not found")
        return

    # Group traces by dashboard
    dashboard_traces = defaultdict(list)

    for trace in all_traces:
        surface_id = trace.get('surface_id', '')

        # Determine dashboard based on surface_id
        if surface_id == 'DASH-ADMIN' or surface_id.startswith('DASH-ADMIN'):
            dashboard_traces['HUB_DASH_ADMIN'].append(trace)
        elif surface_id == 'DASH-OPS' or surface_id.startswith('DASH-OPS'):
            dashboard_traces['HUB_DASH_OPS'].append(trace)
        elif surface_id == 'DASH-FIN' or surface_id.startswith('DASH-FIN'):
            dashboard_traces['HUB_DASH_FINANCE'].append(trace)
        elif surface_id == 'DASH-SUPPORT' or surface_id.startswith('DASH-SUPPORT'):
            dashboard_traces['HUB_DASH_SUPPORT'].append(trace)
        elif surface_id == 'marketing' or surface_id == 'DASH-MKT':
            dashboard_traces['HUB_DASH_MARKETING'].append(trace)
        elif surface_id == 'DASH-HR' or surface_id.startswith('DASH-HR'):
            dashboard_traces['HUB_DASH_HR'].append(trace)
        elif surface_id.startswith('DASH-ESF') or surface_id.startswith('DASH-MRF'):
            dashboard_traces['HUB_DASH_SERVICES'].append(trace)
        elif surface_id == 'DASH-FLEET' or surface_id.startswith('DASH-FLEET'):
            dashboard_traces['HUB_DASH_FLEET'].append(trace)
        elif surface_id == 'DASH-PARTNER' or surface_id.startswith('DASH-PARTNER'):
            dashboard_traces['HUB_DASH_PARTNER'].append(trace)
        elif surface_id == 'DASH-SSOT' or surface_id.startswith('DASH-SSOT'):
            dashboard_traces['HUB_DASH_SSOT'].append(trace)
        elif surface_id == 'DASH-BI' or surface_id.startswith('DASH-BI'):
            dashboard_traces['HUB_DASH_DATA'].append(trace)
        else:
            # Default to admin for generic traces
            dashboard_traces['HUB_DASH_ADMIN'].append(trace)

    # Create individual files
    for hub_id in DASHBOARD_HUBS.keys():
        traces = dashboard_traces.get(hub_id, [])
        filename = f"{hub_id}_TRACEABILITY.csv"
        output_path = output_dir / filename

        print(f"Creating {filename} with {len(traces)} traces...")

        with open(output_path, 'w', encoding='utf-8', newline='') as f:
            if headers and traces:
                writer = csv.DictWriter(f, fieldnames=headers)
                writer.writeheader()
                writer.writerows(traces)

        print(f"  ✓ Created {filename} with {len(traces)} traces")

def create_individual_runtime_vars_files(root_dir, output_dir):
    """Create individual RUNTIME_VARS_CATALOG.json files for each dashboard"""
    print("\n" + "=" * 80)
    print("Creating individual RUNTIME_VARS_CATALOG.json files for each dashboard")
    print("=" * 80)

    # Read Master RUNTIME_VARS_CATALOG.json
    master_vars_path = root_dir / 'dashboards' / 'Master_dashboard RUNTIME_VARS_CATALOG.json'

    if master_vars_path.exists():
        with open(master_vars_path, 'r', encoding='utf-8') as f:
            all_vars = json.load(f)
    else:
        print(f"Warning: {master_vars_path} not found")
        return

    # Group vars by service/dashboard
    dashboard_vars = defaultdict(list)

    for var in all_vars:
        var_key = var.get('var_key', '')
        service_ref = var.get('service_ref', '')

        # Determine dashboard based on service_ref
        if service_ref in ['DSH', 'AMN', 'SND'] or 'DSH' in var_key or 'OPS' in var_key:
            dashboard_vars['HUB_DASH_OPS'].append(var)
        elif service_ref == 'WLT' or 'FIN' in var_key or 'WALLET' in var_key:
            dashboard_vars['HUB_DASH_FINANCE'].append(var)
        elif 'SUPPORT' in var_key or 'CRM' in var_key:
            dashboard_vars['HUB_DASH_SUPPORT'].append(var)
        elif 'MKT' in var_key or 'MARKETING' in var_key:
            dashboard_vars['HUB_DASH_MARKETING'].append(var)
        elif 'HR' in var_key:
            dashboard_vars['HUB_DASH_HR'].append(var)
        elif 'FLEET' in var_key or 'CAPTAIN' in var_key:
            dashboard_vars['HUB_DASH_FLEET'].append(var)
        elif 'PARTNER' in var_key:
            dashboard_vars['HUB_DASH_PARTNER'].append(var)
        elif 'SSOT' in var_key:
            dashboard_vars['HUB_DASH_SSOT'].append(var)
        elif 'BI' in var_key or 'ANALYTICS' in var_key:
            dashboard_vars['HUB_DASH_DATA'].append(var)
        else:
            # Global vars go to admin dashboard
            dashboard_vars['HUB_DASH_ADMIN'].append(var)

    # Create individual files
    for hub_id in DASHBOARD_HUBS.keys():
        vars_list = dashboard_vars.get(hub_id, [])
        filename = f"{hub_id}_RUNTIME_VARS_CATALOG.json"
        output_path = output_dir / filename

        print(f"Creating {filename} with {len(vars_list)} variables...")

        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(vars_list, f, ensure_ascii=False, indent=2)

        print(f"  ✓ Created {filename} with {len(vars_list)} variables")

def create_individual_readmes(output_dir):
    """Create README files for each dashboard"""
    print("\n" + "=" * 80)
    print("Creating individual README.md files for each dashboard")
    print("=" * 80)

    for hub_id, config in DASHBOARD_HUBS.items():
        readme_content = f"""# {config["name"]} / {config["name_ar"]}

## Description / الوصف

{config["description"]}

## Files / الملفات

- `{hub_id}_OpenAPI.yaml` - API specifications for this dashboard
- `{hub_id}_SCREENS_CATALOG.csv` - Screen definitions and user flows
- `{hub_id}_TRACEABILITY.csv` - Traceability matrix linking screens to operations
- `{hub_id}_RUNTIME_VARS_CATALOG.json` - Runtime configuration variables

## Services / الخدمات

{", ".join(config["services"])}

## Tags / العلامات

{", ".join(config["tags"]) if config["tags"] else "No specific tags"}

## Architecture / الهيكل

This dashboard is part of the BThwani Platform's comprehensive dashboard system, providing dedicated functionality for {config["description"].lower()}.

هذه اللوحة جزء من نظام لوحات التحكم الشامل في منصة بثواني، وتوفر وظائف مخصصة ل{config["description"].lower()}.

## Development / التطوير

- All API operations are defined in the OpenAPI specification
- Screen flows are documented in the SCREENS_CATALOG
- Runtime configuration is managed through RUNTIME_VARS_CATALOG
- Traceability ensures proper linking between UI and backend operations

جميع عمليات API معرّفة في مواصفات OpenAPI والشاشات موثقة في SCREENS_CATALOG وإعدادات وقت التشغيل مدارة من خلال RUNTIME_VARS_CATALOG والتتبع يضمن الربط الصحيح بين الواجهة والخلفية.
"""

        filename = f"{hub_id}_README.md"
        output_path = output_dir / filename

        with open(output_path, 'w', encoding='utf-8') as f:
            f.write(readme_content)

        print(f"✓ Created {filename}")

def main():
    root_dir = Path(__file__).parent.parent
    output_dir = root_dir / 'dashboards'

    print("=" * 80)
    print("CREATING INDIVIDUAL DASHBOARD FILES")
    print("إنشاء ملفات لوحات تحكم منفصلة")
    print("=" * 80)
    print()

    # Create individual OpenAPI files
    create_individual_openapi_files(root_dir, output_dir)

    # Create individual screens files
    create_individual_screens_files(root_dir, output_dir)

    # Create individual traceability files
    create_individual_traceability_files(root_dir, output_dir)

    # Create individual runtime vars files
    create_individual_runtime_vars_files(root_dir, output_dir)

    # Create README files
    create_individual_readmes(output_dir)

    print("\n" + "=" * 80)
    print("✓ INDIVIDUAL DASHBOARD FILES CREATION COMPLETE!")
    print("✓ تم إكمال إنشاء ملفات لوحات التحكم المنفصلة!")
    print("=" * 80)

    # Summary
    print("\nCreated files for each dashboard:")
    for hub_id, config in DASHBOARD_HUBS.items():
        print(f"- {hub_id}: {config['name']} / {config['name_ar']}")
        print("  ├── {hub_id}_OpenAPI.yaml")
        print("  ├── {hub_id}_SCREENS_CATALOG.csv")
        print("  ├── {hub_id}_TRACEABILITY.csv")
        print("  ├── {hub_id}_RUNTIME_VARS_CATALOG.json")
        print("  └── {hub_id}_README.md")

if __name__ == '__main__':
    main()

