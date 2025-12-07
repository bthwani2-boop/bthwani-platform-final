#!/usr/bin/env python3
"""
UNKNOWN Operations Final Verification
=====================================
🎯 Verify ZERO UNKNOWN achieved
"""

import pandas as pd
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]
MASTER_OPS = REPO_ROOT / "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"


def main():
    print("="*80)
    print("UNKNOWN OPS FINAL VERIFICATION - Phase D Batch 4.1")
    print("="*80)
    print("🎯 ZERO UNKNOWN CAMPAIGN - Final check")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Load
    ops_df = pd.read_csv(MASTER_OPS, encoding='utf-8-sig', low_memory=False)
    
    # Check UNKNOWN
    unknown = ops_df[ops_df['service_code'] == 'UNKNOWN']
    
    print(f"\n🏆 VERIFICATION RESULTS")
    print("="*80)
    print(f"\n📊 Total Operations: {len(ops_df)}")
    print(f"📊 UNKNOWN Operations: {len(unknown)}")
    print(f"📊 Classified Operations: {len(ops_df) - len(unknown)}")
    print(f"📊 Classification Rate: {(len(ops_df) - len(unknown))/len(ops_df)*100:.2f}%")
    
    # By service distribution
    print(f"\n📊 Operations by Service:")
    by_service = ops_df['service_code'].value_counts()
    for service, count in list(by_service.items())[:20]:
        icon = '✅' if service != 'UNKNOWN' else '⚠️'
        print(f"   {icon} {service}: {count}")
    
    # Exit criteria
    print(f"\n✅ EXIT CRITERIA VALIDATION:")
    print(f"   1. UNKNOWN = 0: {'PASS ✅' if len(unknown) == 0 else 'FAIL ⚠️'}")
    print(f"   2. All ops classified: {'PASS ✅' if len(unknown) == 0 else 'FAIL ⚠️'}")
    
    target_achieved = len(unknown) == 0
    
    if target_achieved:
        print(f"\n{'🎊 TARGET ACHIEVED - ZERO UNKNOWN! 🎊'}")
        print("\n" + "="*80)
        print("🎊 UNKNOWN OPS ZERO CAMPAIGN - SUCCESS!")
        print("="*80)
        print("✅ All operations classified")
        print("✅ No UNKNOWN operations remain")
        print("✅ Platform 100% classified")
        print("="*80)
    else:
        print(f"\n⚠️  {len(unknown)} UNKNOWN operations remain")
    
    return {
        'total_ops': len(ops_df),
        'unknown_ops': len(unknown),
        'classification_rate': round((len(ops_df) - len(unknown))/len(ops_df)*100, 2),
        'target_achieved': target_achieved
    }


if __name__ == "__main__":
    main()

