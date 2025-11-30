#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
فحص دقيق لمشكلة HUB_DASH_ADMIN
"""

def check_admin():
    screens_catalog = set()
    screens_trace = set()

    with open('dashboards/HUB_DASH_ADMIN_SCREENS_CATALOG.csv', 'r', encoding='utf-8') as f:
        lines = f.readlines()
        for line in lines[1:]:
            parts = line.strip().split(',')
            if len(parts) > 12:
                screen_id = parts[12].strip()
                if screen_id and not screen_id.startswith('"'):
                    screens_catalog.add(screen_id)

    with open('dashboards/HUB_DASH_ADMIN_TRACEABILITY.csv', 'r', encoding='utf-8') as f:
        lines = f.readlines()
        for line in lines[1:]:
            parts = line.strip().split(',')
            if len(parts) >= 2:
                screen_id = parts[1].strip()
                if screen_id:
                    screens_trace.add(screen_id)

    print(f'SCREENS_CATALOG: {len(screens_catalog)} شاشة')
    print(f'TRACEABILITY: {len(screens_trace)} شاشة')

    missing = screens_catalog - screens_trace
    extra = screens_trace - screens_catalog

    print(f'مفقود: {len(missing)}')
    for s in sorted(missing):
        print(f'  - {s}')

    print(f'إضافي: {len(extra)}')
    for s in sorted(list(extra)[:5]):  # أول 5 فقط
        print(f'  - {s}')

if __name__ == '__main__':
    check_admin()
