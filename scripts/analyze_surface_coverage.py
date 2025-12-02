#!/usr/bin/env python3
"""
Analyze surface coverage - check how many surface_exposed operations are actually in intersection
تحليل التغطية الحقيقية للعمليات المصنفة كـ surface_exposed
"""

import csv
from datetime import datetime

def analyze_surface_coverage():
    """Analyze actual coverage of surface_exposed operations"""

    print("=" * 70)
    print("  BThwani - Surface Coverage Analysis")
    print("  Check surface_exposed operations coverage in intersection")
    print(f"  Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 70)

    # File paths
    classification_file = "reports/parity/OAS_surface_classification.csv"
    intersection_file = "reports/parity/OAS_Surfaces_intersection.csv"

    print(f"Reading classification file: {classification_file}")
    classifications = {}
    with open(classification_file, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            method = row['method']
            path = row['path']
            key = f"{method}:{path}"
            classifications[key] = row

    print(f"Reading intersection file: {intersection_file}")
    intersections = set()
    with open(intersection_file, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            method = row['method']
            path = row['path']
            key = f"{method}:{path}"
            intersections.add(key)

    print(f"Loaded {len(classifications)} classified operations")
    print(f"Found {len(intersections)} operations in intersection")

    # Analyze coverage
    surface_exposed_in_intersection = 0
    internal_in_intersection = 0
    unknown_in_intersection = 0

    surface_exposed_total = 0
    internal_total = 0
    unknown_total = 0

    for key, op in classifications.items():
        classification = op['classification']

        if classification == 'surface_exposed':
            surface_exposed_total += 1
            if key in intersections:
                surface_exposed_in_intersection += 1
        elif classification == 'internal_only':
            internal_total += 1
            if key in intersections:
                internal_in_intersection += 1
        elif classification == 'unknown':
            unknown_total += 1
            if key in intersections:
                unknown_in_intersection += 1

    print("\nCoverage Analysis Results:")
    print(f"  Total classified operations: {len(classifications)}")

    print("\nSurface Exposed Operations:")
    print(f"  Total surface_exposed: {surface_exposed_total}")
    print(f"  In intersection: {surface_exposed_in_intersection}")
    if surface_exposed_total > 0:
        coverage = surface_exposed_in_intersection / surface_exposed_total * 100
        print(f"  Coverage: {coverage:.1f}%")

    print("\nInternal Only Operations:")
    print(f"  Total internal_only: {internal_total}")
    print(f"  In intersection: {internal_in_intersection}")
    if internal_total > 0:
        coverage = internal_in_intersection / internal_total * 100
        print(f"  Coverage: {coverage:.1f}%")

    print("\nUnknown Operations:")
    print(f"  Total unknown: {unknown_total}")
    print(f"  In intersection: {unknown_in_intersection}")
    if unknown_total > 0:
        coverage = unknown_in_intersection / unknown_total * 100
        print(f"  Coverage: {coverage:.1f}%")

    print("\nSummary:")
    total_intersection = len(intersections)
    accounted_for = surface_exposed_in_intersection + internal_in_intersection + unknown_in_intersection
    print(f"  Total operations in intersection: {total_intersection}")
    print(f"  Accounted for in classification: {accounted_for}")
    print(f"  Unaccounted: {total_intersection - accounted_for}")

    # Target analysis
    if surface_exposed_total > 0:
        actual_coverage = surface_exposed_in_intersection / surface_exposed_total * 100
        print(f"  Actual surface coverage: {actual_coverage:.1f}%")
        if actual_coverage >= 70:
            print("  RESULT: Target achieved! Surface coverage meets requirements.")
        else:
            deficit = 70 - actual_coverage
            print(f"  RESULT: Coverage deficit: {deficit:.1f}% below 70% target")

    print("\n[SUCCESS] Surface coverage analysis completed!")
    print("=" * 70)

if __name__ == "__main__":
    analyze_surface_coverage()
