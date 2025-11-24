#!/usr/bin/env tsx

/**
 * Guard: No PII/Secrets in Logs
 *
 * This script scans the codebase for potential logging of sensitive information
 * including PII, secrets, and other confidential data that should not appear in logs.
 *
 * Exit codes:
 * 0 - No violations found
 * 1 - Violations found
 */

import { readFileSync, readdirSync, statSync } from 'fs';
import { join, extname, resolve } from 'path';
import { glob } from 'glob';

interface Violation {
  file: string;
  line: number;
  content: string;
  type: 'pii' | 'secret' | 'sensitive';
  description: string;
}

class LoggingGuard {
  private violations: Violation[] = [];
  private readonly sourceExtensions = ['.ts', '.js', '.tsx', '.jsx'];

  // Patterns that indicate logging of sensitive data
  private readonly dangerousPatterns = [
    // استثناء آمن: SafeLogger مسموح به
    {
      pattern: /SafeLogger\.(?:info|error|warn|debug|logBusinessEvent|logOperation)/i,
      type: 'safe' as const,
      description: 'SafeLogger usage is allowed'
    },
    // Direct logging of sensitive objects
    {
      pattern: /console\.log.*(?:password|token|secret|key|auth|cvv|iban|card|otp)/i,
      type: 'secret' as const,
      description: 'Logging authentication credentials or secrets'
    },
    // Logging PII with user identifiers
    {
      pattern: /(?:console|logger)\.(?:log|info|warn|error|debug).*\b(?:user_id|userId|partner_id|captain_id|donor_id)\b.*\b(?:phone|email|address|balance|amount|wallet_balance)\b/i,
      type: 'pii' as const,
      description: 'Logging user identifiers with sensitive financial/PII data'
    },
    // Logging entire request/response objects
    {
      pattern: /(?:console|logger)\.(?:log|info|warn|error|debug).*\b(?:req|request|ctx|body|query|params)\b.*\{/i,
      type: 'sensitive' as const,
      description: 'Logging entire request body/query/params objects'
    },
    // Financial data with amounts
    {
      pattern: /(?:console|logger)\.(?:log|info|warn|error|debug).*\b(?:balance|amount|price|cost|wallet_balance|settlement_amount)\b.*\d+/i,
      type: 'sensitive' as const,
      description: 'Logging financial amounts with numeric values'
    },
    // Location/GPS coordinates
    {
      pattern: /(?:console|logger)\.(?:log|info|warn|error|debug).*\b(?:lat|lng|latitude|longitude|location|coordinates|geohash)\b.*\d+\.?\d*/i,
      type: 'pii' as const,
      description: 'Logging GPS coordinates or location data'
    },
    // PII fields in general
    {
      pattern: /(?:console|logger)\.(?:log|info|warn|error|debug).*\b(?:phone|email|address|national_id|id_number|blood_type)\b/i,
      type: 'pii' as const,
      description: 'Logging PII fields (phone, email, address, IDs)'
    },
    // Wallet and payment data
    {
      pattern: /(?:console|logger)\.(?:log|info|warn|error|debug).*\b(?:wallet|payment|card|iban|swift|bank_account)\b/i,
      type: 'sensitive' as const,
      description: 'Logging wallet and payment-related data'
    }
  ];

  // Files and directories to exclude from scanning
  private readonly excludePatterns = [
    'node_modules/**',
    'dist/**',
    'build/**',
    '.next/**',
    '.nuxt/**',
    '.output/**',
    '.turbo/**',
    '.vercel/**',
    'coverage/**',
    '**/*.test.ts',
    '**/*.spec.ts',
    '**/*.test.js',
    '**/*.spec.js',
    '**/*.generated.ts',
    '**/*.generated.js',
    'scripts/**', // Exclude scripts directory itself
    'security/**', // Exclude security policies
    'docs/**', // Exclude documentation
    'temp/**',
    'tmp/**',
    'artifacts/**',
    'snapshots/**',
    '**/*.d.ts',
    '**/types/**',
    '**/*.config.js',
    '**/*.config.ts',
    '**/jest.config.*',
    '**/vitest.config.*',
    '**/webpack.config.*'
  ];

  async scan(): Promise<void> {
    console.log('🔍 Scanning codebase for PII/Secrets in logs...\n');

    const files = await this.findSourceFiles();
    console.log(`📁 Found ${files.length} source files to scan\n`);

    for (const file of files) {
      await this.scanFile(file);
    }

    this.reportResults();
  }

  private async findSourceFiles(): Promise<string[]> {
    const pattern = `**/*{${this.sourceExtensions.join(',')}}`;
    const files = await glob(pattern, {
      ignore: this.excludePatterns,
      cwd: process.cwd()
    });

    return files.map(file => resolve(process.cwd(), file));
  }

  private async scanFile(filePath: string): Promise<void> {
    try {
      const content = readFileSync(filePath, 'utf-8');
      const lines = content.split('\n');

      lines.forEach((line, index) => {
        this.checkLine(filePath, line, index + 1);
      });
    } catch (error) {
      console.warn(`⚠️  Could not read file: ${filePath}`);
    }
  }

  private checkLine(filePath: string, line: string, lineNumber: number): void {
    // Skip comments and empty lines
    if (line.trim().startsWith('//') || line.trim().startsWith('/*') || line.trim() === '') {
      return;
    }

    // Check if line contains safe logging patterns first
    const safePattern = this.dangerousPatterns.find(p => p.type === 'safe');
    if (safePattern && safePattern.pattern.test(line)) {
      return; // SafeLogger usage is allowed
    }

    for (const { pattern, type, description } of this.dangerousPatterns) {
      if (type === 'safe') continue; // Skip safe patterns

      if (pattern.test(line)) {
        this.violations.push({
          file: filePath,
          line: lineNumber,
          content: line.trim(),
          type,
          description
        });
        break; // Only report first match per line
      }
    }
  }

  private reportResults(): void {
    if (this.violations.length === 0) {
      console.log('✅ No PII/Secrets found in logs!');
      console.log('🎉 Logging guard passed successfully.\n');
      return;
    }

    console.log('❌ Found violations in logging:');
    console.log('================================\n');

    // Group violations by type
    const violationsByType = this.violations.reduce((acc, violation) => {
      if (!acc[violation.type]) {
        acc[violation.type] = [];
      }
      acc[violation.type].push(violation);
      return acc;
    }, {} as Record<string, Violation[]>);

    for (const [type, violations] of Object.entries(violationsByType)) {
      console.log(`🚨 ${type.toUpperCase()} VIOLATIONS (${violations.length}):`);
      console.log('-'.repeat(50));

      violations.forEach(violation => {
        console.log(`📄 ${violation.file}:${violation.line}`);
        console.log(`💬 ${violation.content}`);
        console.log(`📋 ${violation.description}\n`);
      });
    }

    console.log(`\n💡 Fix these violations by:`);
    console.log(`   • Using correlation_id instead of user_id in logs`);
    console.log(`   • Logging hashed versions of sensitive data`);
    console.log(`   • Avoiding logging of request.body entirely`);
    console.log(`   • Using structured logging with safe fields only`);

    console.log(`\n❌ ${this.violations.length} violations found. Logging guard FAILED.\n`);
    process.exit(1);
  }
}

// Run the guard
async function main() {
  try {
    const guard = new LoggingGuard();
    await guard.scan();
  } catch (error) {
    console.error('💥 Error running logging guard:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

export { LoggingGuard, Violation };
