#!/usr/bin/env python3
"""
Comprehensive Background Operations Extractor - PHASE 1
Extracts CRON jobs, webhooks, background tasks, and scheduled operations
"""

import os
import re
import csv
import glob
from datetime import datetime
from pathlib import Path

def find_background_files():
    """Find files that might contain background operations"""
    background_files = []

    # Search in services for background operation files
    search_patterns = [
        "services/srv-*/src/**/*.ts",
        "services/srv-*/src/**/*.js",
        "services/srv-*/**/*.ts",
        "services/srv-*/**/*.js",
        "apps/**/*.ts",
        "apps/**/*.js"
    ]

    extensions = ['ts', 'js', 'mjs', 'cjs']

    for pattern in search_patterns:
        try:
            files = glob.glob(pattern, recursive=True)
            background_files.extend(files)
        except:
            pass

    # Filter out node_modules and build directories
    filtered_files = []
    for file in background_files:
        if not any(skip in file for skip in ['node_modules', '/dist/', '/build/', '/.git/', '__pycache__']):
            filtered_files.append(file)

    return filtered_files

def extract_cron_jobs(content, file_path):
    """Extract CRON job definitions and schedules"""
    cron_jobs = []

    # Common CRON patterns
    cron_patterns = [
        # @Cron decorator (NestJS)
        r'@Cron\s*\(\s*[\'"]([^\'"]+)[\'"]?\s*(?:,\s*\{([^}]*)\})?\)',
        # node-cron patterns
        r'cron\.schedule\s*\(\s*[\'"]([^\'"]+)[\'"]',
        # node-schedule patterns
        r'scheduleJob\s*\(\s*[\'"]([^\'"]+)[\'"]',
        # setInterval patterns (long running)
        r'setInterval\s*\([^,]+,\s*(\d+)\s*\)',
        # Custom scheduling decorators
        r'@Scheduled?\s*\(\s*[\'"]([^\'"]+)[\'"]',
    ]

    lines = content.split('\n')

    for line_num, line in enumerate(lines, 1):
        line = line.strip()

        for pattern in cron_patterns:
            matches = re.findall(pattern, line, re.IGNORECASE)
            for match in matches:
                if isinstance(match, tuple):
                    schedule = match[0]
                    options = match[1] if len(match) > 1 else ''
                else:
                    schedule = match
                    options = ''

                # Find the method name (next non-decorator line)
                method_name = find_method_name_from_line(lines, line_num)

                if method_name:
                    cron_job = {
                        'type': 'cron',
                        'schedule': schedule,
                        'method_name': method_name,
                        'options': options.strip(),
                        'file_path': file_path,
                        'line_number': line_num
                    }
                    cron_jobs.append(cron_job)

    return cron_jobs

def extract_webhooks(content, file_path):
    """Extract webhook endpoints and configurations"""
    webhooks = []

    # Webhook patterns
    webhook_patterns = [
        # HTTP methods for webhook routes
        r'@(?:Post|Put|Patch)\s*\(\s*[\'"]([^\'"]*webhook[^\'"]*)[\'"]',
        r'@(?:Post|Put|Patch)\s*\(\s*[\'"]([^\'"]*hook[^\'"]*)[\'"]',
        # Webhook handler methods
        r'(?:handleWebhook|processWebhook|webhookHandler)\s*\(',
        # Stripe/webhook patterns
        r'stripe\.webhooks\.constructEvent',
        r'webhook.*signature.*verify',
        # Generic webhook endpoints
        r'/webhooks?/[^\'"\s]*',
    ]

    lines = content.split('\n')

    for line_num, line in enumerate(lines, 1):
        line = line.strip()

        for pattern in webhook_patterns:
            matches = re.findall(pattern, line, re.IGNORECASE)
            for match in matches:
                endpoint = match if isinstance(match, str) else str(match)

                # Find method name
                method_name = find_method_name_from_line(lines, line_num)

                if method_name:
                    webhook = {
                        'type': 'webhook',
                        'endpoint': endpoint,
                        'method_name': method_name,
                        'handler_type': determine_webhook_type(line),
                        'file_path': file_path,
                        'line_number': line_num
                    }
                    webhooks.append(webhook)

    return webhooks

def extract_background_tasks(content, file_path):
    """Extract background tasks, queues, and async operations"""
    background_tasks = []

    # Background task patterns
    task_patterns = [
        # Queue/Bull patterns
        r'@Process\s*\(\s*[\'"]([^\'"]+)[\'"]',
        r'add\s*\(\s*[\'"]([^\'"]+)[\'"]',
        # Worker patterns
        r'Worker\s*\(\s*[\'"]([^\'"]+)[\'"]',
        # Background job patterns
        r'background.*job|job.*background',
        # Async task patterns
        r'@Background\s*\(\s*[\'"]([^\'"]+)[\'"]',
    ]

    lines = content.split('\n')

    for line_num, line in enumerate(lines, 1):
        line = line.strip()

        for pattern in task_patterns:
            matches = re.findall(pattern, line, re.IGNORECASE)
            for match in matches:
                task_name = match if isinstance(match, str) else str(match)

                method_name = find_method_name_from_line(lines, line_num)

                if method_name:
                    task = {
                        'type': 'background_task',
                        'task_name': task_name,
                        'method_name': method_name,
                        'task_type': determine_task_type(line),
                        'file_path': file_path,
                        'line_number': line_num
                    }
                    background_tasks.append(task)

    return background_tasks

def find_method_name_from_line(lines, start_line):
    """Find method name from a specific line"""
    for i in range(start_line, len(lines)):
        line = lines[i].strip()

        # Skip decorator lines and empty lines
        if line.startswith('@') or not line:
            continue

        # Look for async method definition
        async_match = re.match(r'async\s+(\w+)\s*\(', line)
        if async_match:
            return async_match.group(1)

        # Look for regular method definition
        method_match = re.match(r'(\w+)\s*\([^)]*\)\s*\{', line)
        if method_match:
            return method_match.group(1)

    return None

def determine_webhook_type(line):
    """Determine webhook type from line content"""
    line_lower = line.lower()

    if 'stripe' in line_lower:
        return 'stripe'
    elif 'paypal' in line_lower or 'payment' in line_lower:
        return 'payment'
    elif 'github' in line_lower:
        return 'github'
    elif 'slack' in line_lower:
        return 'slack'
    else:
        return 'generic'

def determine_task_type(line):
    """Determine background task type"""
    line_lower = line.lower()

    if 'queue' in line_lower or 'bull' in line_lower:
        return 'queue'
    elif 'worker' in line_lower:
        return 'worker'
    elif 'cron' in line_lower or 'schedule' in line_lower:
        return 'scheduled'
    else:
        return 'background'

def process_background_file(file_path):
    """Process a single background operations file"""
    try:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()
    except Exception as e:
        print(f"Error reading {file_path}: {e}")
        return []

    operations = []

    # Extract different types of background operations
    cron_jobs = extract_cron_jobs(content, file_path)
    webhooks = extract_webhooks(content, file_path)
    background_tasks = extract_background_tasks(content, file_path)

    operations.extend(cron_jobs)
    operations.extend(webhooks)
    operations.extend(background_tasks)

    # Add common fields
    for op in operations:
        service_code = extract_service_code(file_path)
        op_uid = f"{service_code}:{op['type'].upper()}:{op['method_name']}"

        op.update({
            'op_uid': op_uid,
            'service_code': service_code,
            'source_file': file_path.replace('\\', '/'),
            'is_from_code': 'true',
            'extracted_at': datetime.now().isoformat()
        })

    return operations

def extract_service_code(file_path):
    """Extract service code from file path"""
    path_parts = Path(file_path).parts

    for part in path_parts:
        if part.startswith('srv-'):
            return part.replace('srv-', '').upper()

    # Check for app types
    if 'app-user' in file_path:
        return 'APP-USER'
    elif 'app-partner' in file_path:
        return 'APP-PARTNER'
    elif 'app-captain' in file_path:
        return 'APP-CAPTAIN'
    elif 'app-field' in file_path:
        return 'APP-FIELD'

    return 'SYSTEM'

def main():
    print("Starting comprehensive background operations extraction...")

    # Find background operation files
    background_files = find_background_files()
    print(f"Found {len(background_files)} potential background operation files")

    all_operations = []

    # Process each file
    for i, file_path in enumerate(background_files, 1):
        print(f"Processing {i}/{len(background_files)}: {os.path.basename(file_path)}")

        operations = process_background_file(file_path)

        if operations:
            all_operations.extend(operations)
            print(f"  OK: Extracted {len(operations)} background operations")

    print(f"\nTotal background operations extracted: {len(all_operations)}")

    if all_operations:
        # Create reports directory
        os.makedirs("reports/extract", exist_ok=True)

        # Write to CSV
        output_file = "reports/extract/background_operations_raw.csv"
        fieldnames = ['op_uid', 'service_code', 'type', 'method_name', 'schedule', 'endpoint', 'task_name', 'options', 'handler_type', 'task_type', 'source_file', 'line_number', 'is_from_code', 'extracted_at']

        with open(output_file, 'w', newline='', encoding='utf-8') as csvfile:
            writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(all_operations)

        print(f"Background operations written to {output_file}")

        # Update master file
        master_file = "registry/master/Master_DASH_ACTIONS.csv"  # Using this for now, might need separate file
        with open(master_file, 'a', newline='', encoding='utf-8') as csvfile:
            writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
            writer.writerows(all_operations)

        print(f"Background operations appended to master file: {master_file}")

        # Statistics
        operation_types = {}
        services = set()

        for op in all_operations:
            op_type = op['type']
            operation_types[op_type] = operation_types.get(op_type, 0) + 1
            services.add(op['service_code'])

        print("\nBackground Operations Statistics:")
        print(f"  Operation Types: {operation_types}")
        print(f"  Services: {len(services)} - {sorted(services)}")

        # Most common types
        if operation_types:
            most_common = max(operation_types.items(), key=lambda x: x[1])
            print(f"  Most Common Type: {most_common[0]} ({most_common[1]} operations)")

    else:
        print("No background operations extracted!")

if __name__ == "__main__":
    main()
