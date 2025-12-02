#!/usr/bin/env python3
"""
تحليل شامل ودقيق 100% لجميع الأسطح والعمليات والمسارات
"""

import csv
import json
from pathlib import Path
from collections import defaultdict, Counter

def analyze_master_oas_operations():
    """تحليل ملف Master_OAS_OPERATIONS.csv"""
    operations = []
    services = defaultdict(int)
    hubs = defaultdict(int)
    kinds = defaultdict(int)

    with open('registry/master-ops/Master_OAS_OPERATIONS.csv', 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            operations.append(row)
            services[row.get('ServiceTag', 'UNKNOWN')] += 1
            hubs[row.get('Hub', 'UNKNOWN')] += 1
            kinds[row.get('Kind', 'UNKNOWN')] += 1

    return operations, dict(services), dict(hubs), dict(kinds)

def analyze_master_traceability():
    """تحليل ملف Master_TRACEABILITY.csv"""
    traces = []
    surfaces = defaultdict(lambda: {'operations': 0, 'screens': set(), 'paths': set()})
    surface_types = defaultdict(int)

    with open('registry/master-ops/Master_TRACEABILITY.csv', 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            traces.append(row)
            surface = row.get('Surface', 'UNKNOWN')
            if surface != 'UNKNOWN':
                surfaces[surface]['operations'] += 1
                surfaces[surface]['screens'].add(row.get('ScreenId', ''))
                surfaces[surface]['paths'].add(row.get('Path', ''))
                surface_types[surface.split(':')[0] if ':' in surface else surface] += 1

    # تحويل sets إلى counts
    for surface, data in surfaces.items():
        data['screens'] = len(data['screens'])
        data['paths'] = len(data['paths'])

    return traces, dict(surfaces), dict(surface_types)

def analyze_master_screens():
    """تحليل ملف Master_SCREENS_CATALOG.csv"""
    screens = []
    screen_types = defaultdict(int)
    app_screens = defaultdict(int)

    with open('registry/master-ops/Master_SCREENS_CATALOG.csv', 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            screens.append(row)
            screen_id = row.get('ScreenId', 'UNKNOWN')
            if ':' in screen_id:
                app_type = screen_id.split(':')[0]
                app_screens[app_type] += 1
            screen_types[row.get('Type', 'UNKNOWN')] += 1

    return screens, dict(screen_types), dict(app_screens)

def analyze_runtime_vars():
    """تحليل ملف Master_RUNTIME_VARS_CATALOG.csv"""
    vars_list = []
    var_types = defaultdict(int)
    services = defaultdict(int)

    with open('registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv', 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            vars_list.append(row)
            var_types[row.get('Type', 'UNKNOWN')] += 1
            services[row.get('Service', 'UNKNOWN')] += 1

    return vars_list, dict(var_types), dict(services)

def generate_comprehensive_report():
    """إنشاء تقرير شامل"""
    print("=" * 80)
    print("تحليل شامل ودقيق 100% لجميع الأسطح والعمليات والمسارات")
    print("=" * 80)

    # تحليل العمليات
    operations, services, hubs, kinds = analyze_master_oas_operations()
    print(f"\n🔍 إجمالي العمليات: {len(operations)}")

    print("\n📊 توزيع العمليات حسب الخدمة:")
    for service, count in sorted(services.items(), key=lambda x: x[1], reverse=True):
        if service != 'UNKNOWN':
            print("15")

    print("\n📊 توزيع العمليات حسب نوع المصدر:")
    for kind, count in sorted(kinds.items(), key=lambda x: x[1], reverse=True):
        print("15")

    print("\n📊 توزيع العمليات حسب Hub:")
    for hub, count in sorted(hubs.items(), key=lambda x: x[1], reverse=True):
        print("15")

    # تحليل التتبع
    traces, surfaces, surface_types = analyze_master_traceability()
    print(f"\n🔍 إجمالي إدخالات التتبع: {len(traces)}")

    print("\n📊 أكثر الأسطح استخداماً (Top 20):")
    sorted_surfaces = sorted(surfaces.items(), key=lambda x: x[1]['operations'], reverse=True)[:20]
    for surface, data in sorted_surfaces:
        print("30")

    print("\n📊 توزيع الأسطح حسب النوع:")
    for surface_type, count in sorted(surface_types.items(), key=lambda x: x[1], reverse=True):
        print("15")

    # تحليل الشاشات
    screens, screen_types, app_screens = analyze_master_screens()
    print(f"\n🔍 إجمالي الشاشات: {len(screens)}")

    print("\n📊 توزيع الشاشات حسب التطبيق:")
    for app, count in sorted(app_screens.items(), key=lambda x: x[1], reverse=True):
        print("15")

    print("\n📊 توزيع الشاشات حسب النوع:")
    for screen_type, count in sorted(screen_types.items(), key=lambda x: x[1], reverse=True):
        print("15")

    # تحليل المتغيرات
    vars_list, var_types, var_services = analyze_runtime_vars()
    print(f"\n🔍 إجمالي متغيرات التشغيل: {len(vars_list)}")

    print("\n📊 توزيع المتغيرات حسب النوع:")
    for var_type, count in sorted(var_types.items(), key=lambda x: x[1], reverse=True):
        print("15")

    print("\n📊 توزيع المتغيرات حسب الخدمة:")
    for service, count in sorted(var_services.items(), key=lambda x: x[1], reverse=True):
        print("15")

    # تحليل شامل للأسطح
    print("\n" + "=" * 80)
    print("📋 تقرير شامل للأسطح - تفصيل كامل")
    print("=" * 80)

    print("\n🔴 الأسطح الأكثر استخداماً (أكثر من 10 عمليات):")
    high_usage_surfaces = {k: v for k, v in surfaces.items() if v['operations'] > 10}
    for surface, data in sorted(high_usage_surfaces.items(), key=lambda x: x[1]['operations'], reverse=True):
        print(f"\n🟡 {surface}:")
        print(f"   • العمليات: {data['operations']}")
        print(f"   • الشاشات: {data['screens']}")
        print(f"   • المسارات: {data['paths']}")

    print("\n🟠 الأسطح المتوسطة الاستخدام (5-10 عمليات):")
    medium_usage_surfaces = {k: v for k, v in surfaces.items() if 5 <= v['operations'] <= 10}
    for surface, data in sorted(medium_usage_surfaces.items(), key=lambda x: x[1]['operations'], reverse=True):
        print(f"\n🟡 {surface}:")
        print(f"   • العمليات: {data['operations']}")
        print(f"   • الشاشات: {data['screens']}")
        print(f"   • المسارات: {data['paths']}")

    print("\n🟢 الأسطح المنخفضة الاستخدام (1-4 عمليات):")
    low_usage_surfaces = {k: v for k, v in surfaces.items() if 1 <= v['operations'] <= 4}
    print(f"إجمالي الأسطح المنخفضة الاستخدام: {len(low_usage_surfaces)}")
    print("عرض أول 20 سطح فقط:")
    for surface, data in sorted(low_usage_surfaces.items(), key=lambda x: x[1]['operations'], reverse=True)[:20]:
        print(f"   • {surface}: {data['operations']} عمليات")

    print("\n⚫ الأسطح بدون عمليات:")
    no_operations_surfaces = {k: v for k, v in surfaces.items() if v['operations'] == 0}
    print(f"إجمالي الأسطح بدون عمليات: {len(no_operations_surfaces)}")

    # ملخص نهائي
    print("\n" + "=" * 80)
    print("📊 الملخص النهائي")
    print("=" * 80)
    print(f"إجمالي العمليات: {len(operations)}")
    print(f"إجمالي إدخالات التتبع: {len(traces)}")
    print(f"إجمالي الشاشات: {len(screens)}")
    print(f"إجمالي متغيرات التشغيل: {len(vars_list)}")
    print(f"إجمالي الأسطح: {len(surfaces)}")
    print()
    print("توزيع الأسطح حسب مستوى الاستخدام:")
    high_count = len(high_usage_surfaces)
    medium_count = len(medium_usage_surfaces)
    low_count = len(low_usage_surfaces)
    none_count = len(no_operations_surfaces)

    print(f"• عالية الاستخدام (>10 عمليات): {high_count} سطح")
    print(f"• متوسطة الاستخدام (5-10 عمليات): {medium_count} سطح")
    print(f"• منخفضة الاستخدام (1-4 عمليات): {low_count} سطح")
    print(f"• بدون عمليات: {none_count} سطح")

if __name__ == '__main__':
    generate_comprehensive_report()
