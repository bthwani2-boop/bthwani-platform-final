#!/usr/bin/env tsx

/**
 * Guard: Idempotency Key Validation
 *
 * This script scans NestJS controllers for POST/PUT/PATCH endpoints that handle
 * financial or sensitive operations and ensures they validate Idempotency-Key headers.
 *
 * Exit codes:
 * 0 - All financial endpoints have idempotency validation
 * 1 - Missing idempotency validation found
 */

import { readFileSync } from 'fs';
import { glob } from 'glob';
import { resolve } from 'path';

interface Violation {
  file: string;
  method: string;
  endpoint: string;
  line: number;
  description: string;
}

interface ControllerAnalysis {
  file: string;
  endpoints: Endpoint[];
}

interface Endpoint {
  method: string;
  route: string;
  line: number;
  hasIdempotencyCheck: boolean;
  isFinancial: boolean;
}

class IdempotencyGuard {
  private violations: Violation[] = [];

  // Financial/sensitive operation patterns
  private readonly financialPatterns = [
    /@Post.*(?:payment|transaction|settlement|wallet|balance|transfer|charge)/i,
    /@Put.*(?:payment|transaction|settlement|wallet|balance|transfer)/i,
    /@Patch.*(?:payment|transaction|settlement|wallet|balance|transfer)/i,
    /@Post.*(?:order|booking|reservation)/i,
    /@Post.*(?:refund|cancel|void)/i,
    /@Post.*(?:payout|withdrawal)/i,
    // Service-specific patterns
    /@Post.*wlt/i, // Wallet operations
    /@Post.*fin/i, // Finance operations
    /@Post.*dsh.*(?:quote|order|payment)/i, // DSH financial operations
    /@Post.*esf.*request/i, // ESF sensitive requests
  ];

  // Idempotency validation patterns
  private readonly idempotencyPatterns = [
    /idempotency.?key/i,
    /Idempotency.?Key/i,
    /IDEMPOTENCY.?KEY/i,
    /idempotencyKey/i,
    /@Header.*idempotency/i,
    /headers\[.*idempotency/i,
    /ctx\.headers\[.*idempotency/i,
    /request\.headers\[.*idempotency/i,
  ];

  async scan(): Promise<void> {
    console.log('🔍 Scanning controllers for idempotency validation...\n');

    const controllers = await this.findControllers();
    console.log(`📁 Found ${controllers.length} controller files to scan\n`);

    for (const controllerPath of controllers) {
      await this.analyzeController(controllerPath);
    }

    this.reportResults();
  }

  private async findControllers(): Promise<string[]> {
    const patterns = [
      'services/*/src/**/*.controller.ts',
      'services/*/src/**/*.controller.js',
      'src/**/*.controller.ts',
      'src/**/*.controller.js'
    ];

    const allFiles: string[] = [];
    for (const pattern of patterns) {
      const files = await glob(pattern, {
        ignore: ['node_modules/**', 'dist/**', 'test/**', '**/*.spec.ts', '**/*.test.ts'],
        cwd: process.cwd()
      });
      allFiles.push(...files);
    }

    return [...new Set(allFiles)].map(file => resolve(process.cwd(), file));
  }

  private async analyzeController(filePath: string): Promise<void> {
    try {
      const content = readFileSync(filePath, 'utf-8');
      const lines = content.split('\n');
      const endpoints: Endpoint[] = [];

      lines.forEach((line, index) => {
        const endpoint = this.parseEndpoint(line, index + 1);
        if (endpoint) {
          endpoint.hasIdempotencyCheck = this.checkIdempotencyValidation(lines, index);
          endpoints.push(endpoint);
        }
      });

      this.validateEndpoints(filePath, endpoints);
    } catch (error) {
      console.warn(`⚠️  Could not read controller: ${filePath}`);
    }
  }

  private parseEndpoint(line: string, lineNumber: number): Endpoint | null {
    // Match HTTP method decorators
    const httpMethodMatch = line.match(/@(Post|Put|Patch|Delete)\s*\(\s*['"]([^'"]*)['"]\s*\)/i);
    if (!httpMethodMatch) return null;

    const method = httpMethodMatch[1].toUpperCase();
    const route = httpMethodMatch[2];

    // Check if this is a financial/sensitive operation
    const isFinancial = this.financialPatterns.some(pattern => pattern.test(line));

    return {
      method,
      route,
      line: lineNumber,
      hasIdempotencyCheck: false,
      isFinancial
    };
  }

  private checkIdempotencyValidation(lines: string[], endpointLine: number): boolean {
    // Look for idempotency validation in the next 20 lines (method implementation)
    const searchRange = 20;
    const startLine = Math.max(0, endpointLine);
    const endLine = Math.min(lines.length, endpointLine + searchRange);

    for (let i = startLine; i < endLine; i++) {
      const line = lines[i];
      if (this.idempotencyPatterns.some(pattern => pattern.test(line))) {
        return true;
      }
    }

    return false;
  }

  private validateEndpoints(filePath: string, endpoints: Endpoint[]): void {
    endpoints.forEach(endpoint => {
      if (endpoint.isFinancial && !endpoint.hasIdempotencyCheck) {
        // Only POST/PUT/PATCH need idempotency for financial operations
        if (['POST', 'PUT', 'PATCH'].includes(endpoint.method)) {
          this.violations.push({
            file: filePath,
            method: endpoint.method,
            endpoint: endpoint.route,
            line: endpoint.line,
            description: `Financial ${endpoint.method} endpoint missing Idempotency-Key validation`
          });
        }
      }
    });
  }

  private reportResults(): void {
    if (this.violations.length === 0) {
      console.log('✅ All financial endpoints have proper idempotency validation!');
      console.log('🎉 Idempotency guard passed successfully.\n');
      return;
    }

    console.log('❌ Found missing idempotency validation:');
    console.log('==========================================\n');

    // Group violations by file
    const violationsByFile = this.violations.reduce((acc, violation) => {
      if (!acc[violation.file]) {
        acc[violation.file] = [];
      }
      acc[violation.file].push(violation);
      return acc;
    }, {} as Record<string, Violation[]>);

    for (const [file, fileViolations] of Object.entries(violationsByFile)) {
      console.log(`📄 ${file}:`);
      console.log('-'.repeat(50));

      fileViolations.forEach(violation => {
        console.log(`🔴 ${violation.method} ${violation.endpoint} (line ${violation.line})`);
        console.log(`   ${violation.description}\n`);
      });
    }

    console.log(`\n💡 Fix these violations by adding:`);
    console.log(`   • @Header('Idempotency-Key') idempotencyKey: string`);
    console.log(`   • Validation logic in the method`);
    console.log(`   • Storage of request fingerprint with TTL`);

    console.log(`\n❌ ${this.violations.length} violations found. Idempotency guard FAILED.\n`);
    process.exit(1);
  }
}

// Run the guard
async function main() {
  try {
    const guard = new IdempotencyGuard();
    await guard.scan();
  } catch (error) {
    console.error('💥 Error running idempotency guard:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

export { IdempotencyGuard, Violation };
