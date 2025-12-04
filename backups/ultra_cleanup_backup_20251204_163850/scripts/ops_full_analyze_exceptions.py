#!/usr/bin/env python3
"""
ops_full_analyze_exceptions.py

تحليل OPS_COVERAGE_MATRIX_OPS_FULL_* وتصنيف كل عملية إلى Bucket
(OSS Full Wave-1 / MN-01).
"""

import csv
import sys
from pathlib import Path
from typing import Dict, List, Tuple
from datetime import datetime

# ============ CONFIG: عدّل حسب أعمدة OPS_COVERAGE_MATRIX إذا لزم ============
# تأكد من أسماء الأعمدة بالنظر إلى رأس الملف OPS_COVERAGE_MATRIX_OPS_FULL_*.csv

COL_OPERATION_ID = "operation_id"
COL_PATH = "path"
COL_METHOD = "method"
COL_SERVICE = "service_code"

COL_HAS_OAS = "has_oas"
COL_HAS_TRACE = "has_trace"
COL_HAS_SCREEN = "has_screen"
COL_HAS_RUNTIME = "has_runtime_var"
# ============================================================================


def str_to_bool(v: str) -> bool:
    v = (v or "").strip().lower()
    return v in ("1", "true", "yes", "y")


def find_latest_matrix(reports_dir: Path) -> Path:
    candidates = list(reports_dir.glob("OPS_COVERAGE_MATRIX_OPS_FULL_*.csv"))
    if not candidates:
        raise FileNotFoundError(f"No OPS_COVERAGE_MATRIX_OPS_FULL_*.csv in {reports_dir}")
    # آخر ملف حسب وقت التعديل
    candidates.sort(key=lambda p: p.stat().st_mtime, reverse=True)
    return candidates[0]


def bucket_for_row(row: Dict[str, str]) -> str:
    has_oas = str_to_bool(row.get(COL_HAS_OAS, "0"))
    has_trace = str_to_bool(row.get(COL_HAS_TRACE, "0"))
    has_screen = str_to_bool(row.get(COL_HAS_SCREEN, "0"))
    has_runtime = str_to_bool(row.get(COL_HAS_RUNTIME, "0"))

    # FULL (كل الأبعاد مكتملة)
    if has_oas and has_trace and has_screen and has_runtime:
        return "FULL"

    # UI only: يوجد Trace أو Screen لكن بدون OAS
    if not has_oas and (has_trace or has_screen):
        return "B_UI_ONLY_NO_OAS"

    # OAS only: عنده OAS بدون Trace/Screen
    if has_oas and not has_trace and not has_screen:
        return "A_OAS_ONLY_NO_UI"

    # Missing Trace فقط
    if has_oas and has_screen and not has_trace:
        return "C_MISSING_TRACE"

    # Missing Screen فقط
    if has_oas and has_trace and not has_screen:
        return "D_MISSING_SCREEN"

    # Missing runtime vars (مكتمل تقريبًا لكن بدون Runtime Vars)
    if has_oas and (has_trace or has_screen) and not has_runtime:
        return "E_MISSING_RUNTIME_VARS"

    # أي حالة مركّبة أخرى
    return "Z_OTHER_COMBINATION"


def main(argv: List[str] | None = None) -> int:
    argv = argv or sys.argv[1:]
    repo_root = Path(__file__).resolve().parents[1]
    reports_dir = repo_root / "reports" / "ops-full"

    print("============================================================")
    print("  BThwani - OPS Full Exceptions Analyzer (Wave-1 / MN-01)")
    print(f"  RepoRoot : {repo_root}")
    print(f"  Reports  : {reports_dir}")
    print("============================================================")

    matrix_path = find_latest_matrix(reports_dir)
    print(f"Using coverage matrix: {matrix_path}")

    rows: List[Dict[str, str]] = []
    with matrix_path.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            rows.append({k: (v or "") for k, v in row.items()})

    print(f"Total rows in matrix: {len(rows)}")

    # تصنيف إلى Buckets
    bucketed_rows: List[Dict[str, str]] = []
    summary: Dict[Tuple[str, str], int] = {}

    for row in rows:
        bucket = bucket_for_row(row)
        row["bucket"] = bucket
        bucketed_rows.append(row)

        service = row.get(COL_SERVICE, "").strip() or "UNKNOWN_SERVICE"
        key = (service, bucket)
        summary[key] = summary.get(key, 0) + 1

    # إخراج الملفات
    ts = datetime.now().strftime("%Y%m%d-%H%M%S")
    bucketed_path = reports_dir / f"OPS_EXCEPTIONS_BUCKETED_OPS_FULL_{ts}.csv"
    summary_path = reports_dir / f"OPS_EXCEPTIONS_SUMMARY_OPS_FULL_{ts}.csv"

    # bucketed
    if bucketed_rows:
        fieldnames = list(bucketed_rows[0].keys())
    else:
        fieldnames = []

    with bucketed_path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(bucketed_rows)

    # summary
    with summary_path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["service_code", "bucket", "count"])
        for (service, bucket), cnt in sorted(summary.items()):
            writer.writerow([service, bucket, cnt])

    print()
    print(f"Wrote bucketed exceptions   : {bucketed_path}")
    print(f"Wrote exceptions summary    : {summary_path}")
    print("Done.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
