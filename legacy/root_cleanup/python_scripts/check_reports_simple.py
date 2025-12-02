#!/usr/bin/env python3
"""
فحص بسيط للتقارير
"""

def check_oas_report():
    """فحص تقرير العمليات الموجودة في OAS فقط"""
    print("=== OAS ONLY REPORT ===")
    try:
        with open('registry/master-ops/reports/ops_only_in_oas_20251127_213020.csv', 'r', encoding='utf-8') as f:
            lines = f.readlines()
            print(f"Total lines: {len(lines)}")
            print("First 10 lines:")
            for i, line in enumerate(lines[:10]):
                print(f"{i+1}: {line.strip()}")
    except Exception as e:
        print(f"Error: {e}")

def check_trace_report():
    """فحص تقرير العمليات الموجودة في Traceability فقط"""
    print("\n=== TRACEABILITY ONLY REPORT ===")
    try:
        with open('registry/master-ops/reports/ops_only_in_trace_20251127_215910.csv', 'r', encoding='utf-8') as f:
            lines = f.readlines()
            print(f"Total lines: {len(lines)}")
            print("First 10 lines:")
            for i, line in enumerate(lines[:10]):
                print(f"{i+1}: {line.strip()}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == '__main__':
    check_oas_report()
    check_trace_report()
