#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
فحص دقيق لمشكلة HUB_DASH_ADMIN
"""

def debug_admin():
    # قراءة SCREENS_CATALOG
    screens_in_catalog = set()
    with open('dashboards/HUB_DASH_ADMIN_SCREENS_CATALOG.csv', 'r', encoding='utf-8') as f:
        lines = f.readlines()
        for line in lines[1:]:
            parts = line.strip().split(',')
            if len(parts) > 12:
                screen_id = parts[12].strip()
                if screen_id:
                    screens_in_catalog.add(screen_id)

    # قراءة TRACEABILITY
    screens_in_trace = set()
    with open('dashboards/HUB_DASH_ADMIN_TRACEABILITY.csv', 'r', encoding='utf-8') as f:
        lines = f.readlines()
        for line in lines[1:]:
            parts = line.strip().split(',')
            if len(parts) >= 2:
                screen_id = parts[1].strip()
                if screen_id:
                    screens_in_trace.add(screen_id)

    print(f'شاشات في SCREENS_CATALOG: {len(screens_in_catalog)}')
    print(f'شاشات في TRACEABILITY: {len(screens_in_trace)}')

    missing = screens_in_catalog - screens_in_trace
    extra = screens_in_trace - screens_in_catalog

    print(f'\nمفقود في TRACEABILITY ({len(missing)}):')
    for screen in sorted(missing):
        print(f'  {screen}')

    print(f'\nإضافي في TRACEABILITY ({len(extra)}):')
    for screen in sorted(extra):
        print(f'  {screen}')

    # فحص عينة
    print('\n--- عينة من البيانات ---')
    with open('dashboards/HUB_DASH_ADMIN_SCREENS_CATALOG.csv', 'r', encoding='utf-8') as f:
        sample_lines = f.readlines()[1:6]
        print('عينة من SCREENS_CATALOG:')
        for i, line in enumerate(sample_lines):
            parts = line.strip().split(',')
            if len(parts) > 12:
                print(f'  السطر {i+1}: screen_id = "{parts[12]}"')

    with open('dashboards/HUB_DASH_ADMIN_TRACEABILITY.csv', 'r', encoding='utf-8') as f:
        sample_lines = f.readlines()[1:6]
        print('\nعينة من TRACEABILITY:')
        for i, line in enumerate(sample_lines):
            parts = line.strip().split(',')
            if len(parts) >= 2:
                print(f'  السطر {i+1}: screen_id = "{parts[1]}"')

if __name__ == '__main__':
    debug_admin()
