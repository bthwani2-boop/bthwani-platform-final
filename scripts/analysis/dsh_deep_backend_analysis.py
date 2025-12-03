#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
DSH Deep Backend Controllers Analysis
======================================

Extract all endpoints from DSH backend controllers with full details:
- HTTP methods
- Paths
- Controller names
- Decorators
- Potential surfaces
"""

import os
import re
import json
import sys
from pathlib import Path
from datetime import datetime

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🔍 DSH DEEP BACKEND CONTROLLERS ANALYSIS")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# Find all controller files
controllers_dir = Path('services/srv-dsh/src')
controller_files = list(controllers_dir.rglob('*controller*.ts'))
controller_files = [f for f in controller_files if not str(f).endswith('.spec.ts')]

print(f"📂 Found {len(controller_files)} controller files")
print()

# Parse each controller
all_endpoints = []
controller_summary = {}

for controller_file in controller_files:
    controller_name = controller_file.stem
    
    try:
        with open(controller_file, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Extract controller path from @Controller decorator
        controller_path_match = re.search(r"@Controller\(['\"]([^'\"]+)['\"]\)", content)
        base_path = controller_path_match.group(1) if controller_path_match else ''
        
        # Extract all route decorators
        endpoints_in_file = []
        
        # Find all HTTP method decorators
        http_patterns = [
            (r"@Get\(['\"]([^'\"]*)['\"]", 'GET'),
            (r"@Post\(['\"]([^'\"]*)['\"]", 'POST'),
            (r"@Put\(['\"]([^'\"]*)['\"]", 'PUT'),
            (r"@Patch\(['\"]([^'\"]*)['\"]", 'PATCH'),
            (r"@Delete\(['\"]([^'\"]*)['\"]", 'DELETE'),
            (r"@Get\(\)", 'GET'),  # No path (uses controller base path)
            (r"@Post\(\)", 'POST'),
            (r"@Put\(\)", 'PUT'),
            (r"@Patch\(\)", 'PATCH'),
            (r"@Delete\(\)", 'DELETE'),
        ]
        
        for pattern, method in http_patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                route_path = match.group(1) if len(match.groups()) > 0 else ''
                
                # Construct full path
                if base_path:
                    full_path = f"/api/{base_path}"
                    if route_path:
                        full_path = f"{full_path}/{route_path}"
                else:
                    full_path = f"/{route_path}" if route_path else '/'
                
                # Clean path
                full_path = full_path.replace('//', '/').rstrip('/')
                if not full_path:
                    full_path = f"/api/{base_path}" if base_path else '/unknown'
                
                # Infer surface from path
                surface = 'UNKNOWN'
                path_lower = full_path.lower()
                
                if '/user/' in path_lower or '/customer/' in path_lower:
                    surface = 'APP-USER'
                elif '/partner/' in path_lower or '/store/' in path_lower:
                    surface = 'APP-PARTNER'
                elif '/captain/' in path_lower or '/delivery/' in path_lower or '/driver/' in path_lower:
                    surface = 'APP-CAPTAIN'
                elif '/field/' in path_lower:
                    surface = 'APP-FIELD'
                elif '/admin/' in path_lower:
                    surface = 'DASH-ADMIN'
                elif '/ops/' in path_lower:
                    surface = 'DASH-OPS'
                elif '/fleet/' in path_lower:
                    surface = 'DASH-FLEET'
                elif '/partner/' in path_lower:
                    surface = 'APP-PARTNER'
                
                endpoint = {
                    'method': method,
                    'path': full_path,
                    'controller': controller_name,
                    'controller_file': str(controller_file.relative_to(Path('.'))),
                    'inferred_surface': surface,
                    'operation_key': f"DSH:{method}:{full_path}",
                }
                
                endpoints_in_file.append(endpoint)
                all_endpoints.append(endpoint)
        
        controller_summary[controller_name] = {
            'file': str(controller_file.relative_to(Path('.'))),
            'base_path': base_path,
            'endpoints_count': len(endpoints_in_file),
        }
        
        print(f"✅ {controller_name:<40} {len(endpoints_in_file):>3} endpoints")
    
    except Exception as e:
        print(f"❌ {controller_name:<40} Error: {e}")

print()
print(f"📊 Total endpoints extracted: {len(all_endpoints)}")
print()

# Group by surface
print("🎯 Endpoints by inferred surface:")
surface_groups = {}
for ep in all_endpoints:
    surface = ep['inferred_surface']
    if surface not in surface_groups:
        surface_groups[surface] = []
    surface_groups[surface].append(ep)

for surface, endpoints in sorted(surface_groups.items(), key=lambda x: len(x[1]), reverse=True):
    print(f"  • {surface}: {len(endpoints)} endpoints")

print()

# Group by method
print("🎯 Endpoints by HTTP method:")
method_groups = {}
for ep in all_endpoints:
    method = ep['method']
    if method not in method_groups:
        method_groups[method] = []
    method_groups[method].append(ep)

for method, endpoints in sorted(method_groups.items(), key=lambda x: len(x[1]), reverse=True):
    print(f"  • {method}: {len(endpoints)} endpoints")

print()

# Save results
results = {
    'timestamp': datetime.now().isoformat(),
    'service': 'DSH',
    'total_controllers': len(controller_files),
    'total_endpoints': len(all_endpoints),
    'controllers': controller_summary,
    'endpoints': all_endpoints,
    'surface_distribution': {k: len(v) for k, v in surface_groups.items()},
    'method_distribution': {k: len(v) for k, v in method_groups.items()},
}

output_file = 'reports/dsh_backend_controllers_deep_analysis.json'
with open(output_file, 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

print(f"💾 Results saved to: {output_file}")
print()

# Sample endpoints
print("📋 Sample endpoints (first 20):")
print("-" * 80)
print(f"{'Method':<8} {'Path':<50} {'Surface':<15}")
print("-" * 80)
for ep in all_endpoints[:20]:
    print(f"{ep['method']:<8} {ep['path']:<50} {ep['inferred_surface']:<15}")

print()
print("=" * 80)
print("✅ Analysis Complete!")
print(f"📄 Full results: {output_file}")
print("=" * 80)

