#!/usr/bin/env python3
"""
Web Task 001: Create WEBSITE Traces
===================================
Create 135 traces for WEBSITE operations
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
MASTER_TRACE = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
BACKUP_FILE = REPO_ROOT / f"registry/master-ops/backups/Master_TRACEABILITY_backup_website_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"


def infer_website_screen(op_uid, path):
    """Infer screen from website operation"""
    path_str = str(path) if pd.notna(path) else op_uid
    path_lower = path_str.lower()
    
    # Website screens based on typical website structure
    if 'home' in path_lower or path_lower == '/' or path_lower == '/index':
        return 'SCR-WEB-HOME'
    elif 'about' in path_lower:
        return 'SCR-WEB-ABOUT'
    elif 'contact' in path_lower:
        return 'SCR-WEB-CONTACT'
    elif 'help' in path_lower or 'faq' in path_lower:
        return 'SCR-WEB-HELP'
    elif 'terms' in path_lower or 'privacy' in path_lower or 'policy' in path_lower:
        return 'SCR-WEB-LEGAL'
    elif 'blog' in path_lower or 'news' in path_lower:
        return 'SCR-WEB-BLOG'
    elif 'services' in path_lower or 'features' in path_lower:
        return 'SCR-WEB-SERVICES'
    elif 'auth' in path_lower or 'login' in path_lower or 'register' in path_lower:
        return 'SCR-WEB-AUTH'
    else:
        return 'SCR-WEB-GENERAL'


def main():
    print("="*80)
    print("WEB TASK 001: Create WEBSITE Traces")
    print("="*80)
    print("🌐 Creating traces for WEBSITE operations\n")
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    trace_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    
    # Find WEBSITE operations
    website_ops = ops_df[ops_df['surface_id'] == 'WEBSITE'].copy()
    
    # Find existing traces
    trace_col = 'OperationId' if 'OperationId' in trace_df.columns else 'op_uid'
    existing_traces = set(trace_df[trace_col].astype(str))
    
    # Missing traces
    website_missing = website_ops[~website_ops['op_uid'].isin(existing_traces)].copy()
    
    print(f"📊 WEBSITE Operations: {len(website_ops)}")
    print(f"📊 Missing Traces: {len(website_missing)}")
    
    if len(website_missing) == 0:
        print("✅ All WEBSITE operations have traces!")
        return
    
    # Backup
    BACKUP_FILE.parent.mkdir(parents=True, exist_ok=True)
    trace_df.to_csv(BACKUP_FILE, index=False, encoding='utf-8-sig')
    print(f"💾 Backup: {BACKUP_FILE.relative_to(REPO_ROOT)}")
    
    # Create traces
    print(f"\n🔧 Creating {len(website_missing)} traces...")
    
    new_traces = []
    for idx, op in website_missing.iterrows():
        op_uid = op['op_uid']
        path = op['path_or_route'] if 'path_or_route' in op.index else ''
        service = op['service_code'] if 'service_code' in op.index else 'CONTROLPLANE'
        
        screen = infer_website_screen(op_uid, path)
        
        trace_entry = {
            'OperationId': op_uid,
            'ScreenId': screen,
            'SurfaceId': 'WEBSITE',
            'service_code': service,
            'Scenario': 'Website',
            'UserRole': 'VISITOR',
            'IsActive': 'true',
            'Notes': 'Website operation'
        }
        
        new_traces.append(trace_entry)
    
    print(f"   Sample (first 10):")
    for trace in new_traces[:10]:
        print(f"      {trace['OperationId'][:60]}... → {trace['ScreenId']}")
    
    if len(new_traces) > 10:
        print(f"   ... and {len(new_traces) - 10} more")
    
    # Create dataframe
    new_df = pd.DataFrame(new_traces)
    
    # Align columns
    for col in trace_df.columns:
        if col not in new_df.columns:
            new_df[col] = ''
    
    new_df = new_df[trace_df.columns]
    
    # Append and save
    updated_trace = pd.concat([trace_df, new_df], ignore_index=True)
    updated_trace.to_csv(MASTER_TRACE, index=False, encoding='utf-8-sig')
    
    print(f"\n✅ Saved!")
    
    # Verify
    verify_df = pd.read_csv(MASTER_TRACE, encoding='utf-8-sig', low_memory=False)
    website_traced = set(verify_df[trace_col].astype(str)) & set(website_ops['op_uid'].astype(str))
    
    print(f"\n✅ Verification:")
    print(f"   WEBSITE Traced: {len(website_traced)}/{len(website_ops)} ({len(website_traced)/len(website_ops)*100:.1f}%)")
    
    print("\n🏆 SUCCESS!")
    print("="*80)


if __name__ == "__main__":
    main()

