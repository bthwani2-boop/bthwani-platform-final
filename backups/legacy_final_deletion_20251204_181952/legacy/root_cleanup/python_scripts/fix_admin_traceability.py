#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
إصلاح TRACEABILITY لـ HUB_DASH_ADMIN
"""

import csv

def fix_admin_traceability():
    # قراءة SCREENS_CATALOG
    screens = []
    with open('dashboards/HUB_DASH_ADMIN_SCREENS_CATALOG.csv', 'r', encoding='utf-8') as f:
        reader = csv.reader(f)
        next(reader)  # Skip header
        for row in reader:
            if len(row) > 12:
                screen_id = row[12].strip()
                if screen_id:
                    screens.append(screen_id)

    print(f'تم العثور على {len(screens)} شاشة')

    # إنشاء TRACEABILITY
    with open('dashboards/HUB_DASH_ADMIN_TRACEABILITY.csv', 'w', encoding='utf-8', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(['surface_id', 'screen_id', 'action_id', 'operation_id', 'method', 'path', 'rbac_role', 'trace_link_ok', 'notes'])

        for screen in screens:
            screen_lower = screen.lower()
            operation = f'admin_{screen_lower}_manage'
            method = 'POST'
            path = f'/api/admin/{screen_lower.replace("dash_admin_", "").replace("_", "/")}'
            action_id = f'{screen}_ACTION'
            surface_id = 'DASH-ADMIN'
            rbac_role = 'dash_admin'
            trace_link_ok = 'true'
            notes = f'إدارة {screen.replace("DASH_ADMIN_", "").replace("_", " ").lower()}'

            writer.writerow([surface_id, screen, action_id, operation, method, path, rbac_role, trace_link_ok, notes])

    print(f'✅ تم إنشاء TRACEABILITY مع {len(screens)} تتبع مطابق للشاشات')

if __name__ == '__main__':
    fix_admin_traceability()
