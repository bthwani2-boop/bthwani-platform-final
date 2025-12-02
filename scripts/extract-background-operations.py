#!/usr/bin/env python3
"""
Background Operations Extractor - Phase 1.17
Extracts CRON jobs, workers, and webhooks
Comprehensive automated inventory for 100% accuracy
"""

import os
import re
import csv
import glob
from datetime import datetime
from typing import List, Dict, Any


def discover_background_files() -> List[str]:
    """
    Discover all files that may contain background operations
    """
    background_files = []

    # CRON job files
    cron_patterns = [
        "services/srv-*/src/**/*.ts",
        "services/srv-*/src/**/*.js",
        "jobs/**/*.ts",
        "jobs/**/*.js"
    ]

    for pattern in cron_patterns:
        files = glob.glob(pattern, recursive=True)
        background_files.extend(files)

    # Filter out test files and common non-background files
    filtered_files = []
    for file_path in background_files:
        if ('node_modules' not in file_path and
            'dist' not in file_path and
            'test' not in file_path and
            'spec' not in file_path and
            os.path.isfile(file_path)):
            filtered_files.append(file_path)

    return filtered_files


def extract_cron_jobs(file_path: str) -> List[Dict[str, Any]]:
    """
    PHASE 1.18: Extract @Cron decorator jobs from TypeScript/JavaScript files
    """
    cron_jobs = []

    try:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()

        # Find @Cron decorators with various patterns
        cron_patterns = [
            r'@Cron\s*\(\s*[\'"]([^\'"]*)[\'"]\s*(?:,\s*{\s*([^}]*)\s*})?\s*\)\s*(?:@[^@]*\s*)*async\s+(\w+)\s*\(',
            r'@Cron\s*\(\s*[\'"]([^\'"]*)[\'"]\s*\)\s*async\s+(\w+)\s*\(',
        ]

        for pattern in cron_patterns:
            matches = re.findall(pattern, content, re.MULTILINE | re.DOTALL)
            for match in matches:
                if len(match) == 3:
                    cron_expression, options, method_name = match
                else:
                    cron_expression, method_name = match
                    options = ''

                # Extract service code from path
                service_code = 'UNKNOWN'
                if 'services/srv-' in file_path:
                    service_match = re.search(r'services/srv-([^/]+)', file_path)
                    if service_match:
                        service_code = service_match.group(1).upper()

                job_data = {
                    'operation_type': 'cron_job',
                    'cron_expression': cron_expression,
                    'method_name': method_name,
                    'options': options.strip(),
                    'service_code': service_code,
                    'source_file': file_path.replace('\\', '/'),
                    'schedule_description': parse_cron_expression(cron_expression)
                }
                cron_jobs.append(job_data)

    except Exception as e:
        print(f"Error extracting CRON jobs from {file_path}: {str(e)}")

    return cron_jobs


def parse_cron_expression(expression: str) -> str:
    """
    Parse CRON expression and provide human-readable description
    """
    # Basic CRON parsing (simplified)
    parts = expression.split()

    if len(parts) >= 5:
        minute, hour, day, month, day_of_week = parts[:5]

        descriptions = []

        if minute == '0' and hour == '0':
            descriptions.append("Daily at midnight")
        elif minute == '0':
            descriptions.append(f"Hourly at :{hour}")
        elif hour == '*' and minute != '*':
            descriptions.append(f"Every hour at minute {minute}")
        else:
            descriptions.append(f"Custom schedule: {expression}")

        # Add day/month info if specific
        if day != '*':
            descriptions.append(f"on day {day}")
        if month != '*':
            descriptions.append(f"in month {month}")

        return ' '.join(descriptions)

    return f"CRON: {expression}"


def extract_workers(file_path: str) -> List[Dict[str, Any]]:
    """
    PHASE 1.19: Extract worker classes and queue processors
    """
    workers = []

    try:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()

        # Extract service code
        service_code = 'UNKNOWN'
        if 'services/srv-' in file_path:
            service_match = re.search(r'services/srv-([^/]+)', file_path)
            if service_match:
                service_code = service_match.group(1).upper()

        # Find worker classes
        worker_patterns = [
            r'export\s+class\s+(\w+Worker)\s+extends\s+Worker',
            r'export\s+class\s+(\w+Processor)\s+extends\s+Worker',
            r'@Processor\s*\(\s*[\'"]([^\'"]*)[\'"]\s*\)\s*export\s+class\s+(\w+)',
        ]

        for pattern in worker_patterns:
            matches = re.findall(pattern, content, re.MULTILINE | re.DOTALL)
            for match in matches:
                if len(match) == 2:  # @Processor pattern
                    queue_name, class_name = match
                else:  # extends Worker pattern
                    class_name = match[0]
                    queue_name = 'default'

                worker_data = {
                    'operation_type': 'worker',
                    'class_name': class_name,
                    'queue_name': queue_name,
                    'service_code': service_code,
                    'source_file': file_path.replace('\\', '/'),
                    'description': f"Background worker for {queue_name} queue"
                }
                workers.append(worker_data)

        # Find worker methods
        method_patterns = [
            r'@Process\s*\(\s*[\'"]([^\'"]*)[\'"]\s*\)\s*async\s+(\w+)\s*\(',
            r'@OnQueueActive\s*\([^)]*\)\s*async\s+(\w+)\s*\(',
            r'@OnQueueCompleted\s*\([^)]*\)\s*async\s+(\w+)\s*\(',
        ]

        for pattern in method_patterns:
            matches = re.findall(pattern, content, re.MULTILINE | re.DOTALL)
            for match in matches:
                if len(match) == 2:  # @Process pattern
                    job_name, method_name = match
                    event_type = 'process'
                else:  # Event listener pattern
                    method_name = match[0]
                    job_name = 'queue_event'
                    event_type = 'event'

                worker_data = {
                    'operation_type': 'worker_method',
                    'method_name': method_name,
                    'job_name': job_name,
                    'event_type': event_type,
                    'service_code': service_code,
                    'source_file': file_path.replace('\\', '/'),
                    'description': f"Worker method: {method_name}"
                }
                workers.append(worker_data)

    except Exception as e:
        print(f"Error extracting workers from {file_path}: {str(e)}")

    return workers


def extract_webhooks(file_path: str) -> List[Dict[str, Any]]:
    """
    PHASE 1.19: Extract webhook handlers and endpoints
    """
    webhooks = []

    try:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()

        # Extract service code
        service_code = 'UNKNOWN'
        if 'services/srv-' in file_path:
            service_match = re.search(r'services/srv-([^/]+)', file_path)
            if service_match:
                service_code = service_match.group(1).upper()

        # Find webhook-related patterns
        webhook_patterns = [
            r'@Post\s*\(\s*[\'"]([^\'"]*webhook[^\'"]*)[\'"]\s*\)\s*async\s+(\w+)\s*\(',
            r'webhook.*handler',
            r'@(?:Get|Post|Put|Delete)\s*\([^)]*webhook[^)]*\)\s*async\s+(\w+)\s*\(',
        ]

        for pattern in webhook_patterns:
            matches = re.findall(pattern, content, re.MULTILINE | re.DOTALL | re.IGNORECASE)
            for match in matches:
                if isinstance(match, tuple):
                    path, method_name = match
                else:
                    method_name = match
                    path = '/webhook'

                webhook_data = {
                    'operation_type': 'webhook',
                    'method_name': method_name,
                    'path': path,
                    'service_code': service_code,
                    'source_file': file_path.replace('\\', '/'),
                    'description': f"Webhook handler: {method_name}"
                }
                webhooks.append(webhook_data)

    except Exception as e:
        print(f"Error extracting webhooks from {file_path}: {str(e)}")

    return webhooks


def generate_background_operation_uid(service_code: str, op_type: str, identifier: str) -> str:
    """
    Generate unique identifier for background operations
    Format: {SERVICE_CODE}:{OP_TYPE}:{IDENTIFIER}
    """
    # Clean identifier for UID generation
    clean_identifier = re.sub(r'[^\w]', '_', identifier).strip('_').upper()
    if not clean_identifier:
        clean_identifier = 'OPERATION'

    uid = f"{service_code}:{op_type.upper()}:{clean_identifier}"
    return uid


def enhance_background_operations_with_metadata(operations: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Enhance background operations with UIDs and additional metadata
    """
    enhanced_operations = []

    for operation in operations:
        # Generate unique identifier based on operation type
        if operation['operation_type'] == 'cron_job':
            identifier = operation['method_name']
        elif operation['operation_type'] == 'worker':
            identifier = operation['class_name']
        elif operation['operation_type'] == 'worker_method':
            identifier = operation['method_name']
        elif operation['operation_type'] == 'webhook':
            identifier = operation['method_name']
        else:
            identifier = 'unknown'

        op_uid = generate_background_operation_uid(
            operation['service_code'],
            operation['operation_type'],
            identifier
        )

        # Add metadata
        enhanced_operation = {
            **operation,
            'op_uid': op_uid,
            'is_from_code': 'true',
            'extracted_at': datetime.now().isoformat()
        }

        enhanced_operations.append(enhanced_operation)

    return enhanced_operations


def write_background_operations_csv(operations: List[Dict[str, Any]], output_file: str):
    """
    Write background operations data to CSV file
    """
    os.makedirs(os.path.dirname(output_file), exist_ok=True)

    fieldnames = [
        'op_uid', 'operation_type', 'service_code', 'method_name', 'class_name',
        'queue_name', 'job_name', 'cron_expression', 'path', 'options',
        'event_type', 'description', 'source_file', 'is_from_code', 'extracted_at'
    ]

    with open(output_file, 'w', newline='', encoding='utf-8') as csvfile:
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        writer.writeheader()

        for operation in operations:
            writer.writerow(operation)


def main():
    """
    Main execution function for background operations extraction
    PHASE 1.17 to 1.19: Complete background operations extraction pipeline
    """
    print("=== PHASE 1.17 to 1.19: Background Operations Extractor ===")
    print("Starting comprehensive background operations extraction...")

    # Discover background files
    background_files = discover_background_files()
    print(f"Found {len(background_files)} potential background operation files")

    all_operations = []

    # Extract operations from each file
    for file_path in background_files:
        print(f"  Analyzing: {os.path.basename(file_path)}")

        # PHASE 1.18: Extract CRON jobs
        cron_jobs = extract_cron_jobs(file_path)
        if cron_jobs:
            print(f"    ✓ Found {len(cron_jobs)} CRON jobs")
            all_operations.extend(cron_jobs)

        # PHASE 1.19: Extract workers and webhooks
        workers = extract_workers(file_path)
        if workers:
            print(f"    ✓ Found {len(workers)} workers")
            all_operations.extend(workers)

        webhooks = extract_webhooks(file_path)
        if webhooks:
            print(f"    ✓ Found {len(webhooks)} webhooks")
            all_operations.extend(webhooks)

    # Enhance operations with metadata and UIDs
    enhanced_operations = enhance_background_operations_with_metadata(all_operations)

    # Write to CSV
    os.makedirs("reports/extract", exist_ok=True)
    output_file = "reports/extract/background_operations_raw.csv"

    write_background_operations_csv(enhanced_operations, output_file)

    # Summary
    print("
=== Background Operations Extraction Complete ===")
    print(f"Total operations extracted: {len(enhanced_operations)}")
    print(f"CRON jobs: {len([op for op in enhanced_operations if op.get('operation_type') == 'cron_job'])}")
    print(f"Workers: {len([op for op in enhanced_operations if op.get('operation_type') == 'worker'])}")
    print(f"Webhooks: {len([op for op in enhanced_operations if op.get('operation_type') == 'webhook'])}")
    print(f"Output file: {output_file}")

    # Show sample operations
    if enhanced_operations:
        print("
Sample operations extracted:"        for i, operation in enumerate(enhanced_operations[:3], 1):
            print(f"  {i}. {operation['op_uid']}")

    return enhanced_operations


if __name__ == "__main__":
    main()