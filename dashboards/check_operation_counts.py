#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Check operation counts in different files
"""

import json
import sys

def setup_utf8():
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')

def main():
    setup_utf8()

    # Check previously extracted operations
    with open('all_operations.json', 'r', encoding='utf-8') as f:
        data = json.load(f)
    print(f'Total operations extracted previously: {len(data)}')

    # Check newly discovered operations
    with open('unanalyzed_results/all_operations_unanalyzed.json', 'r', encoding='utf-8') as f:
        new_data = json.load(f)
    print(f'Newly discovered operations: {len(new_data)}')

    print(f'Expected total: {len(data) + len(new_data)}')

    # Show some examples of new operations
    print("\nExamples of new operations:")
    for i, op in enumerate(new_data[:5]):
        print(f"   {i+1}. {op['operation_id']} - {op['method']} {op['path']}")

if __name__ == "__main__":
    main()
