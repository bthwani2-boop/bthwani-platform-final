#!/usr/bin/env python3
"""
فحص التقارير لفهم العمليات المفقودة
"""

import csv

def check_oas_report():
    """فحص تقرير العمليات الموجودة في OAS فقط"""
    print("=== OAS ONLY REPORT ===")
    with open('registry/master-ops/reports/ops_only_in_oas_20251127_213020.csv', 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        ops = []
        for row in reader:
            ops.append(row['opId'].strip('"'))

        print(f"Total operations in OAS only: {len(ops)}")
        print(f"First 10: {ops[:10]}")

        # تحقق من وجود هذه العمليات في الملف الحالي
        current_ops = {}
        try:
            with open('registry/master-ops/Master_OAS_OPERATIONS.csv', 'r', encoding='utf-8') as f2:
                reader2 = csv.DictReader(f2)
                for row in reader2:
                    op_id = row.get('OperationId', '')
                    if op_id:
                        current_ops[op_id] = row
        except Exception as e:
            print(f"Error loading current OAS: {e}")

        print(f"Current OAS operations: {len(current_ops)}")

        # فحص أول 5 عمليات
        for op in ops[:5]:
            if op in current_ops:
                print(f"✓ {op} exists in current OAS")
            else:
                print(f"✗ {op} missing from current OAS")

def check_trace_report():
    """فحص تقرير العمليات الموجودة في Traceability فقط"""
    print("\n=== TRACEABILITY ONLY REPORT ===")
    with open('registry/master-ops/reports/ops_only_in_trace_20251127_215910.csv', 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        ops = []
        for row in reader:
            ops.append(row['opId'].strip('"'))

        print(f"Total operations in Traceability only: {len(ops)}")
        print(f"First 10: {ops[:10]}")

        # تحقق من وجود هذه العمليات في الملف الحالي
        current_ops = {}
        try:
            with open('registry/master-ops/Master_TRACEABILITY.csv', 'r', encoding='utf-8') as f2:
                reader2 = csv.DictReader(f2)
                for row in reader2:
                    op_id = row.get('OperationId', '')
                    if op_id:
                        current_ops[op_id] = row
        except Exception as e:
            print(f"Error loading current Traceability: {e}")

        print(f"Current Traceability operations: {len(current_ops)}")

        # فحص أول 5 عمليات
        for op in ops[:5]:
            if op in current_ops:
                print(f"✓ {op} exists in current Traceability")
            else:
                print(f"✗ {op} missing from current Traceability")

if __name__ == '__main__':
    check_oas_report()
    check_trace_report()
