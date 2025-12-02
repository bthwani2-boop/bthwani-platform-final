#!/usr/bin/env python3
import yaml
import json
import csv

def check_master_files():
    print("=== Checking master files content ===\n")

    # Check OpenAPI
    try:
        with open('C:/Users/b/Documents/GitHub/bthwani-platform/dashboards/master/Master_dashboard OpenAPI.yaml', 'r', encoding='utf-8') as f:
            data = yaml.safe_load(f)
        paths = data.get('paths', {})
        total_operations = 0
        for path, methods in paths.items():
            total_operations += len(methods)
        print(f"Master_dashboard OpenAPI.yaml:")
        print(f"   - {len(paths)} paths")
        print(f"   - {total_operations} operations\n")
    except Exception as e:
        print(f"Error reading OpenAPI: {e}\n")

    # Check SCREENS_CATALOG
    try:
        with open('C:/Users/b/Documents/GitHub/bthwani-platform/dashboards/master/Master_dashboard SCREENS_CATALOG.csv', 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            screens = list(reader)
        print(f"Master_dashboard SCREENS_CATALOG.csv:")
        print(f"   - {len(screens)} screens\n")
    except Exception as e:
        print(f"Error reading SCREENS_CATALOG: {e}\n")

    # Check TRACEABILITY
    try:
        with open('C:/Users/b/Documents/GitHub/bthwani-platform/dashboards/master/Master_dashboard TRACEABILITY.csv', 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            traces = list(reader)
        print(f"Master_dashboard TRACEABILITY.csv:")
        print(f"   - {len(traces)} traceability entries\n")
    except Exception as e:
        print(f"Error reading TRACEABILITY: {e}\n")

    # Check RUNTIME_VARS
    try:
        with open('C:/Users/b/Documents/GitHub/bthwani-platform/dashboards/master/Master_dashboard RUNTIME_VARS_CATALOG.json', 'r', encoding='utf-8') as f:
            vars_data = json.load(f)
        print(f"Master_dashboard RUNTIME_VARS_CATALOG.json:")
        print(f"   - {len(vars_data)} runtime variables\n")
    except Exception as e:
        print(f"Error reading RUNTIME_VARS: {e}\n")

    print("=== Comparing with extracted data ===\n")

    # Compare with extracted data
    try:
        with open('C:/Users/b/Documents/GitHub/bthwani-platform/dashboards/all_operations.json', 'r', encoding='utf-8') as f:
            all_operations = json.load(f)
        print(f"Extracted data:")
        print(f"   - {len(all_operations)} API operations")
    except Exception as e:
        print(f"Error reading all_operations.json: {e}")

    try:
        with open('C:/Users/b/Documents/GitHub/bthwani-platform/dashboards/all_screens.json', 'r', encoding='utf-8') as f:
            all_screens = json.load(f)
        print(f"   - {len(all_screens)} screens")
    except Exception as e:
        print(f"Error reading all_screens.json: {e}")

    try:
        with open('C:/Users/b/Documents/GitHub/bthwani-platform/dashboards/all_traces.json', 'r', encoding='utf-8') as f:
            all_traces = json.load(f)
        print(f"   - {len(all_traces)} traceability entries")
    except Exception as e:
        print(f"Error reading all_traces.json: {e}")

    try:
        with open('C:/Users/b/Documents/GitHub/bthwani-platform/dashboards/all_vars.json', 'r', encoding='utf-8') as f:
            all_vars = json.load(f)
        print(f"   - {len(all_vars)} runtime variables")
    except Exception as e:
        print(f"Error reading all_vars.json: {e}")

if __name__ == "__main__":
    check_master_files()
