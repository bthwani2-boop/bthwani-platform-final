#!/usr/bin/env python3
"""
تحليل شامل عكسي نهائي لمشروع bthwani-platform
=====================================

الهدف: تحليل عميق من 4 محاور (Operations, Screens, Traceability, Runtime Vars)
المنهجية: Top-Down + Bottom-Up
الوضع: Analysis-Only (بدون تعديل ملفات)
الإخراج: Tasks/Worklists فقط

التاريخ: 2025-12-03
الحالة: Production Ready
"""

import os
import sys
import json
import csv
import re
from pathlib import Path
from typing import Dict, List, Set, Tuple, Any
from collections import defaultdict
import yaml

# تهيئة encoding
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8')

# =============================================================================
# Constants and Paths
# =============================================================================

REPO_ROOT = Path(__file__).parent.parent.parent
REGISTRY_MASTER_OPS = REPO_ROOT / 'registry' / 'master-ops'
REGISTRY_MASTER = REPO_ROOT / 'registry' / 'master'
OAS_DIR = REPO_ROOT / 'oas'
SERVICES_DIR = REPO_ROOT / 'services'
APPS_DIR = REPO_ROOT / 'apps'
WEB_DIR = REPO_ROOT / 'web'
TRACES_DIR = REPO_ROOT / 'traces'
DASHBOARDS_DIR = REPO_ROOT / 'dashboards'

# SSoT Files
MASTER_OPERATIONS = REGISTRY_MASTER_OPS / 'Master_OPERATIONS_UNIVERSE_normalized.csv'
MASTER_SCREENS = REGISTRY_MASTER_OPS / 'Master_SCREENS_CATALOG.csv'
MASTER_TRACEABILITY = REGISTRY_MASTER_OPS / 'Master_TRACEABILITY.csv'
MASTER_OAS_OPS = REGISTRY_MASTER_OPS / 'Master_OAS_OPERATIONS.csv'
MASTER_RUNTIME_VARS = REGISTRY_MASTER_OPS / 'Master_RUNTIME_VARS_CATALOG.csv'
MASTER_OPENAPI = OAS_DIR / 'Master_OpenAPI.yaml'
TRACE_EXCEPTIONS = TRACES_DIR / 'TRACE_EXCEPTIONS.yaml'

# Output
OUTPUT_DIR = REPO_ROOT / 'reports'
OUTPUT_DIR.mkdir(exist_ok=True)

# =============================================================================
# Data Classes
# =============================================================================

class AnalysisResults:
    def __init__(self):
        # Axis 1: Operations
        self.operations_in_master = set()
        self.operations_in_oas = set()
        self.operations_in_backend = set()
        self.operations_in_traces = set()
        
        # Axis 2: Screens
        self.screens_in_master = set()
        self.screens_in_frontend = set()
        self.screens_in_traces = set()
        
        # Axis 3: Traceability
        self.traces_valid = []
        self.traces_invalid = []
        self.orphan_operations = set()
        self.orphan_screens = set()
        
        # Axis 4: Runtime Vars
        self.vars_in_master = set()
        self.vars_in_code = set()
        self.vars_in_env = set()
        
        # Gaps & Conflicts
        self.gaps = defaultdict(list)
        self.conflicts = defaultdict(list)
        
        # Tasks
        self.tasks = []

# =============================================================================
# Utility Functions
# =============================================================================

def read_csv_safe(filepath: Path, encoding='utf-8-sig') -> List[Dict]:
    """قراءة CSV بشكل آمن"""
    try:
        with open(filepath, 'r', encoding=encoding) as f:
            # تخطي الأسطر التي تبدأ بـ #
            lines = [line for line in f if not line.strip().startswith('#')]
        
        # Parse CSV
        reader = csv.DictReader(lines)
        return list(reader)
    except Exception as e:
        print(f"⚠️  Error reading {filepath.name}: {e}")
        return []

def read_yaml_safe(filepath: Path) -> Dict:
    """قراءة YAML بشكل آمن"""
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            return yaml.safe_load(f)
    except Exception as e:
        print(f"⚠️  Error reading {filepath.name}: {e}")
        return {}

def scan_typescript_files(directory: Path, pattern: str) -> List[Path]:
    """مسح ملفات TypeScript بنمط محدد"""
    if not directory.exists():
        return []
    return list(directory.rglob(pattern))

def extract_controllers_operations(services_dir: Path) -> Set[str]:
    """استخراج عمليات من Backend Controllers"""
    operations = set()
    
    controller_files = scan_typescript_files(services_dir, '*.controller.ts')
    
    for file_path in controller_files:
        try:
            content = file_path.read_text(encoding='utf-8')
            
            # استخراج service_code من المسار
            service_match = re.search(r'srv-(\w+)', str(file_path))
            if not service_match:
                continue
            service_code = service_match.group(1).upper()
            
            # استخراج controller path
            controller_match = re.search(r"@Controller\(['\"]([^'\"]+)['\"]\)", content)
            controller_path = controller_match.group(1) if controller_match else ''
            
            # استخراج methods
            methods = re.findall(r"@(Get|Post|Put|Patch|Delete)\(['\"]([^'\"]*)['\"]", content)
            
            for method, path in methods:
                full_path = f"/{controller_path}/{path}".replace('//', '/')
                op_key = f"{service_code}:{method.upper()}:{full_path}"
                operations.add(op_key)
        
        except Exception as e:
            continue
    
    return operations

def extract_frontend_screens(apps_dir: Path, web_dir: Path) -> Set[str]:
    """استخراج شاشات من Frontend"""
    screens = set()
    
    # Scan apps/**/*.tsx
    for app_dir in apps_dir.iterdir():
        if not app_dir.is_dir():
            continue
        
        screen_files = scan_typescript_files(app_dir / 'src' / 'screens', '*.tsx')
        for file_path in screen_files:
            screen_name = file_path.stem
            screens.add(screen_name)
    
    # Scan web/**/*.tsx
    for web_app_dir in web_dir.iterdir():
        if not web_app_dir.is_dir():
            continue
        
        page_files = scan_typescript_files(web_app_dir / 'src', '*.tsx')
        for file_path in page_files:
            page_name = file_path.stem
            screens.add(page_name)
    
    return screens

def extract_runtime_vars_from_code(services_dir: Path) -> Set[str]:
    """استخراج Runtime Vars من الكود"""
    vars_found = set()
    
    # Scan services/*/src/config/*.ts
    config_files = scan_typescript_files(services_dir, 'config/*.ts')
    
    for file_path in config_files:
        try:
            content = file_path.read_text(encoding='utf-8')
            
            # استخراج process.env.*
            env_vars = re.findall(r'process\.env\.(\w+)', content)
            vars_found.update(env_vars)
            
        except Exception as e:
            continue
    
    return vars_found

# =============================================================================
# Analysis Functions - Axis 1: Operations
# =============================================================================

def analyze_operations(results: AnalysisResults):
    """تحليل محور العمليات (Operations)"""
    print("🔍 Axis 1: Analyzing Operations...")
    
    # 1. قراءة Master_OPERATIONS
    print("   ↳ Reading Master_OPERATIONS...")
    master_ops = read_csv_safe(MASTER_OPERATIONS)
    for row in master_ops:
        op_key = row.get('op_uid', '') or row.get('operation_key', '')
        if op_key:
            results.operations_in_master.add(op_key)
    
    print(f"      ✓ Found {len(results.operations_in_master)} operations in Master")
    
    # 2. قراءة Master_OAS_OPERATIONS
    print("   ↳ Reading Master_OAS_OPERATIONS...")
    oas_ops = read_csv_safe(MASTER_OAS_OPS)
    for row in oas_ops:
        op_key = row.get('operation_key', '')
        if op_key:
            results.operations_in_oas.add(op_key)
    
    print(f"      ✓ Found {len(results.operations_in_oas)} operations in OAS")
    
    # 3. استخراج من Backend
    print("   ↳ Scanning Backend controllers...")
    results.operations_in_backend = extract_controllers_operations(SERVICES_DIR)
    print(f"      ✓ Found {len(results.operations_in_backend)} operations in Backend")
    
    # 4. استخراج من Traces
    print("   ↳ Reading Traceability...")
    traces = read_csv_safe(MASTER_TRACEABILITY)
    for row in traces:
        op_id = row.get('OperationId', '')
        if op_id:
            results.operations_in_traces.add(op_id)
    
    print(f"      ✓ Found {len(results.operations_in_traces)} operations in Traces")
    
    # 5. حساب الفجوات
    print("   ↳ Calculating gaps...")
    
    # Backend-only (في Backend لكن ليس في Master)
    backend_only = results.operations_in_backend - results.operations_in_master
    if backend_only:
        results.gaps['backend_only_operations'] = list(backend_only)
        print(f"      ⚠️  {len(backend_only)} backend-only operations")
    
    # Master-only (في Master لكن ليس في Backend)
    master_only = results.operations_in_master - results.operations_in_backend
    if master_only:
        results.gaps['master_only_operations'] = list(master_only)
        print(f"      ⚠️  {len(master_only)} master-only operations (may be deprecated)")
    
    # OAS-only (في OAS لكن ليس في Master_OPERATIONS)
    oas_only = results.operations_in_oas - results.operations_in_master
    if oas_only:
        results.gaps['oas_only_operations'] = list(oas_only)
        print(f"      ⚠️  {len(oas_only)} oas-only operations")
    
    print("   ✓ Operations analysis complete\n")

# =============================================================================
# Analysis Functions - Axis 2: Screens
# =============================================================================

def analyze_screens(results: AnalysisResults):
    """تحليل محور الشاشات (Screens/Surfaces)"""
    print("🔍 Axis 2: Analyzing Screens...")
    
    # 1. قراءة Master_SCREENS
    print("   ↳ Reading Master_SCREENS...")
    master_screens = read_csv_safe(MASTER_SCREENS)
    for row in master_screens:
        screen_id = row.get('ScreenId', '') or row.get('screen_id', '')
        if screen_id:
            results.screens_in_master.add(screen_id)
    
    print(f"      ✓ Found {len(results.screens_in_master)} screens in Master")
    
    # 2. استخراج من Frontend
    print("   ↳ Scanning Frontend screens...")
    results.screens_in_frontend = extract_frontend_screens(APPS_DIR, WEB_DIR)
    print(f"      ✓ Found {len(results.screens_in_frontend)} screens in Frontend")
    
    # 3. استخراج من Traces
    print("   ↳ Reading Traceability...")
    traces = read_csv_safe(MASTER_TRACEABILITY)
    for row in traces:
        screen_id = row.get('ScreenId', '')
        if screen_id:
            results.screens_in_traces.add(screen_id)
    
    print(f"      ✓ Found {len(results.screens_in_traces)} screens in Traces")
    
    # 4. حساب الفجوات
    print("   ↳ Calculating gaps...")
    
    # Frontend-only (في Frontend لكن ليس في Master)
    frontend_only = results.screens_in_frontend - results.screens_in_master
    if frontend_only:
        results.gaps['frontend_only_screens'] = list(frontend_only)
        print(f"      ⚠️  {len(frontend_only)} frontend-only screens")
    
    # Master-only (في Master لكن ليس في Frontend)
    master_only = results.screens_in_master - results.screens_in_frontend
    if master_only:
        results.gaps['master_only_screens'] = list(master_only)
        print(f"      ⚠️  {len(master_only)} master-only screens (may be deprecated)")
    
    print("   ✓ Screens analysis complete\n")

# =============================================================================
# Analysis Functions - Axis 3: Traceability
# =============================================================================

def analyze_traceability(results: AnalysisResults):
    """تحليل محور التتبع (Traceability)"""
    print("🔍 Axis 3: Analyzing Traceability...")
    
    # قراءة Traces
    print("   ↳ Reading Master_TRACEABILITY...")
    traces = read_csv_safe(MASTER_TRACEABILITY)
    
    valid_count = 0
    invalid_count = 0
    
    for row in traces:
        op_id = row.get('OperationId', '')
        screen_id = row.get('ScreenId', '')
        
        # Check validity
        op_valid = (not op_id) or (op_id in results.operations_in_master)
        screen_valid = (not screen_id) or (screen_id in results.screens_in_master)
        
        if op_valid and screen_valid:
            results.traces_valid.append(row)
            valid_count += 1
        else:
            results.traces_invalid.append(row)
            invalid_count += 1
    
    print(f"      ✓ {valid_count} valid traces")
    print(f"      ⚠️  {invalid_count} invalid traces")
    
    # حساب Orphans
    print("   ↳ Finding orphan operations...")
    traced_ops = {row.get('OperationId', '') for row in traces if row.get('OperationId', '')}
    results.orphan_operations = results.operations_in_master - traced_ops
    print(f"      ⚠️  {len(results.orphan_operations)} orphan operations")
    
    print("   ↳ Finding orphan screens...")
    traced_screens = {row.get('ScreenId', '') for row in traces if row.get('ScreenId', '')}
    results.orphan_screens = results.screens_in_master - traced_screens
    print(f"      ⚠️  {len(results.orphan_screens)} orphan screens")
    
    print("   ✓ Traceability analysis complete\n")

# =============================================================================
# Analysis Functions - Axis 4: Runtime Vars
# =============================================================================

def analyze_runtime_vars(results: AnalysisResults):
    """تحليل محور المتغيرات التشغيلية (Runtime Vars)"""
    print("🔍 Axis 4: Analyzing Runtime Variables...")
    
    # 1. قراءة Master_RUNTIME_VARS
    print("   ↳ Reading Master_RUNTIME_VARS...")
    master_vars = read_csv_safe(MASTER_RUNTIME_VARS)
    for row in master_vars:
        var_key = row.get('key', '')
        if var_key:
            results.vars_in_master.add(var_key)
    
    print(f"      ✓ Found {len(results.vars_in_master)} vars in Master")
    
    # 2. استخراج من الكود
    print("   ↳ Scanning code for process.env.*...")
    results.vars_in_code = extract_runtime_vars_from_code(SERVICES_DIR)
    print(f"      ✓ Found {len(results.vars_in_code)} vars in code")
    
    # 3. حساب الفجوات
    print("   ↳ Calculating gaps...")
    
    # Code-only (مستخدمة في الكود لكن ليست في Master)
    code_only = results.vars_in_code - results.vars_in_master
    if code_only:
        results.gaps['code_only_vars'] = list(code_only)
        print(f"      ⚠️  {len(code_only)} code-only vars (undocumented)")
    
    # Master-only (في Master لكن ليست في الكود)
    master_only = results.vars_in_master - results.vars_in_code
    if master_only:
        results.gaps['master_only_vars'] = list(master_only)
        print(f"      ⚠️  {len(master_only)} master-only vars (maybe unused)")
    
    print("   ✓ Runtime vars analysis complete\n")

# =============================================================================
# Task Generation
# =============================================================================

def generate_tasks_from_gaps(results: AnalysisResults):
    """توليد Tasks/Worklists من الفجوات"""
    print("📝 Generating Tasks from gaps...")
    
    task_id = 1
    
    # Tasks for Operations
    if results.gaps.get('backend_only_operations'):
        count = len(results.gaps['backend_only_operations'])
        results.tasks.append({
            'id': f'TASK-AUTO-{task_id:03d}',
            'type': 'ADD',
            'risk': 'low',
            'priority': 'high',
            'axis': 'operations',
            'title_en': f'Add {count} backend-only operations to Master_OPERATIONS',
            'title_ar': f'إضافة {count} عملية backend-only إلى Master_OPERATIONS',
            'target_file': 'registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv',
            'action': 'add_missing_operations',
            'estimated_rows': count,
            'estimated_time_min': max(30, count * 2),
            'safe_to_execute': True,
            'sources': ['Backend controllers'],
            'items': results.gaps['backend_only_operations'][:10]  # عينة فقط
        })
        task_id += 1
    
    if results.gaps.get('oas_only_operations'):
        count = len(results.gaps['oas_only_operations'])
        results.tasks.append({
            'id': f'TASK-AUTO-{task_id:03d}',
            'type': 'ADD',
            'risk': 'low',
            'priority': 'medium',
            'axis': 'operations',
            'title_en': f'Add {count} oas-only operations to Master_OPERATIONS',
            'title_ar': f'إضافة {count} عملية oas-only إلى Master_OPERATIONS',
            'target_file': 'registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv',
            'action': 'add_missing_operations',
            'estimated_rows': count,
            'estimated_time_min': max(30, count * 2),
            'safe_to_execute': True,
            'sources': ['Master_OAS_OPERATIONS.csv'],
            'items': results.gaps['oas_only_operations'][:10]
        })
        task_id += 1
    
    # Tasks for Screens
    if results.gaps.get('frontend_only_screens'):
        count = len(results.gaps['frontend_only_screens'])
        results.tasks.append({
            'id': f'TASK-AUTO-{task_id:03d}',
            'type': 'ADD',
            'risk': 'low',
            'priority': 'high',
            'axis': 'screens',
            'title_en': f'Add {count} frontend-only screens to Master_SCREENS',
            'title_ar': f'إضافة {count} شاشة frontend-only إلى Master_SCREENS',
            'target_file': 'registry/master-ops/Master_SCREENS_CATALOG.csv',
            'action': 'add_missing_screens',
            'estimated_rows': count,
            'estimated_time_min': max(45, count * 3),
            'safe_to_execute': True,
            'sources': ['apps/**/*.tsx', 'web/**/*.tsx'],
            'items': results.gaps['frontend_only_screens'][:10]
        })
        task_id += 1
    
    # Tasks for Traceability
    if results.orphan_operations:
        count = len(results.orphan_operations)
        results.tasks.append({
            'id': f'TASK-AUTO-{task_id:03d}',
            'type': 'ADD',
            'risk': 'medium',
            'priority': 'high',
            'axis': 'traceability',
            'title_en': f'Add traces for {count} orphan operations',
            'title_ar': f'إضافة traces لـ {count} عملية يتيمة',
            'target_file': 'registry/master-ops/Master_TRACEABILITY.csv',
            'action': 'add_missing_traces',
            'estimated_rows': count,
            'estimated_time_min': max(60, count * 5),
            'safe_to_execute': False,
            'requires_manual_decision': True,
            'sources': ['Master_OPERATIONS', 'Master_SCREENS', 'IA_MAP'],
            'items': list(results.orphan_operations)[:10]
        })
        task_id += 1
    
    if results.orphan_screens:
        count = len(results.orphan_screens)
        results.tasks.append({
            'id': f'TASK-AUTO-{task_id:03d}',
            'type': 'ADD',
            'risk': 'medium',
            'priority': 'medium',
            'axis': 'traceability',
            'title_en': f'Add traces for {count} orphan screens',
            'title_ar': f'إضافة traces لـ {count} شاشة يتيمة',
            'target_file': 'registry/master-ops/Master_TRACEABILITY.csv',
            'action': 'add_missing_traces',
            'estimated_rows': count,
            'estimated_time_min': max(60, count * 4),
            'safe_to_execute': False,
            'requires_manual_decision': True,
            'sources': ['Master_SCREENS', 'Master_OPERATIONS', 'Frontend code'],
            'items': list(results.orphan_screens)[:10]
        })
        task_id += 1
    
    # Tasks for Runtime Vars
    if results.gaps.get('code_only_vars'):
        count = len(results.gaps['code_only_vars'])
        results.tasks.append({
            'id': f'TASK-AUTO-{task_id:03d}',
            'type': 'ADD',
            'risk': 'low',
            'priority': 'medium',
            'axis': 'runtime_vars',
            'title_en': f'Add {count} undocumented vars to Master_RUNTIME_VARS',
            'title_ar': f'إضافة {count} متغير غير موثق إلى Master_RUNTIME_VARS',
            'target_file': 'registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv',
            'action': 'add_missing_vars',
            'estimated_rows': count,
            'estimated_time_min': max(30, count * 2),
            'safe_to_execute': True,
            'sources': ['Code (process.env.*)', 'Config files'],
            'items': results.gaps['code_only_vars'][:10]
        })
        task_id += 1
    
    print(f"   ✓ Generated {len(results.tasks)} tasks\n")

# =============================================================================
# Output Generation
# =============================================================================

def save_results(results: AnalysisResults):
    """حفظ النتائج"""
    print("💾 Saving results...")
    
    # 1. JSON Report
    json_output = OUTPUT_DIR / 'comprehensive_reverse_analysis_results_ultimate_20251203.json'
    json_data = {
        'metadata': {
            'created_at': '2025-12-03',
            'analysis_type': 'comprehensive_reverse_analysis',
            'mode': 'analysis_only',
            'total_tasks_generated': len(results.tasks)
        },
        'summary': {
            'operations': {
                'in_master': len(results.operations_in_master),
                'in_oas': len(results.operations_in_oas),
                'in_backend': len(results.operations_in_backend),
                'in_traces': len(results.operations_in_traces),
                'backend_only': len(results.gaps.get('backend_only_operations', [])),
                'oas_only': len(results.gaps.get('oas_only_operations', [])),
                'master_only': len(results.gaps.get('master_only_operations', []))
            },
            'screens': {
                'in_master': len(results.screens_in_master),
                'in_frontend': len(results.screens_in_frontend),
                'in_traces': len(results.screens_in_traces),
                'frontend_only': len(results.gaps.get('frontend_only_screens', [])),
                'master_only': len(results.gaps.get('master_only_screens', []))
            },
            'traceability': {
                'total_traces': len(results.traces_valid) + len(results.traces_invalid),
                'valid_traces': len(results.traces_valid),
                'invalid_traces': len(results.traces_invalid),
                'orphan_operations': len(results.orphan_operations),
                'orphan_screens': len(results.orphan_screens)
            },
            'runtime_vars': {
                'in_master': len(results.vars_in_master),
                'in_code': len(results.vars_in_code),
                'code_only': len(results.gaps.get('code_only_vars', [])),
                'master_only': len(results.gaps.get('master_only_vars', []))
            }
        },
        'gaps': {k: v[:100] for k, v in results.gaps.items()},  # عينة فقط
        'tasks': results.tasks
    }
    
    with open(json_output, 'w', encoding='utf-8') as f:
        json.dump(json_data, f, ensure_ascii=False, indent=2)
    
    print(f"   ✓ Saved JSON: {json_output}")
    
    # 2. CSV Worklist
    csv_output = OUTPUT_DIR / 'ULTIMATE_TASKS_WORKLIST_20251203.csv'
    with open(csv_output, 'w', encoding='utf-8-sig', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=[
            'task_id', 'type', 'risk', 'priority', 'axis',
            'title_en', 'title_ar', 'target_file', 'action',
            'estimated_rows', 'estimated_time_min', 'safe_to_execute',
            'requires_manual_decision', 'sources', 'sample_items'
        ])
        writer.writeheader()
        
        for task in results.tasks:
            writer.writerow({
                'task_id': task['id'],
                'type': task['type'],
                'risk': task['risk'],
                'priority': task['priority'],
                'axis': task['axis'],
                'title_en': task['title_en'],
                'title_ar': task['title_ar'],
                'target_file': task['target_file'],
                'action': task['action'],
                'estimated_rows': task['estimated_rows'],
                'estimated_time_min': task['estimated_time_min'],
                'safe_to_execute': task['safe_to_execute'],
                'requires_manual_decision': task.get('requires_manual_decision', False),
                'sources': '; '.join(task['sources']),
                'sample_items': '; '.join(task.get('items', [])[:5])
            })
    
    print(f"   ✓ Saved CSV: {csv_output}")
    
    print("   ✓ All results saved\n")

# =============================================================================
# Main Analysis Flow
# =============================================================================

def main():
    """Main analysis flow"""
    print("=" * 80)
    print("🔬 BThwani Platform - Comprehensive Reverse Analysis (Ultimate)")
    print("=" * 80)
    print()
    
    results = AnalysisResults()
    
    try:
        # Axis 1: Operations
        analyze_operations(results)
        
        # Axis 2: Screens
        analyze_screens(results)
        
        # Axis 3: Traceability
        analyze_traceability(results)
        
        # Axis 4: Runtime Vars
        analyze_runtime_vars(results)
        
        # Generate Tasks
        generate_tasks_from_gaps(results)
        
        # Save Results
        save_results(results)
        
        # Print Summary
        print("=" * 80)
        print("✅ Analysis Complete!")
        print("=" * 80)
        print(f"\n📊 Summary:")
        print(f"   • Operations: {len(results.operations_in_master)} in Master, "
              f"{len(results.operations_in_backend)} in Backend, "
              f"{len(results.operations_in_oas)} in OAS")
        print(f"   • Screens: {len(results.screens_in_master)} in Master, "
              f"{len(results.screens_in_frontend)} in Frontend")
        print(f"   • Traces: {len(results.traces_valid)} valid, "
              f"{len(results.traces_invalid)} invalid")
        print(f"   • Runtime Vars: {len(results.vars_in_master)} in Master, "
              f"{len(results.vars_in_code)} in Code")
        print(f"\n   • Tasks Generated: {len(results.tasks)}")
        print()
        
    except Exception as e:
        print(f"\n❌ Error during analysis: {e}")
        import traceback
        traceback.print_exc()
        return 1
    
    return 0

if __name__ == '__main__':
    sys.exit(main())

