#!/usr/bin/env tsx

/**
 * Guard: Webhook HMAC Validation
 *
 * This script scans webhook endpoints and handlers to ensure they properly
 * validate HMAC signatures and implement replay attack protection.
 *
 * Exit codes:
 * 0 - All webhook endpoints have proper HMAC validation
 * 1 - Missing or incomplete HMAC validation found
 */

import { readFileSync } from 'fs';
import { glob } from 'glob';
import { resolve } from 'path';

interface Violation {
  file: string;
  endpoint: string;
  line: number;
  type: 'missing_signature' | 'missing_timestamp' | 'missing_replay_check' | 'weak_algorithm';
  description: string;
}

class WebhookHmacGuard {
  private violations: Violation[] = [];

  // Webhook endpoint patterns
  private readonly webhookPatterns = [
    /webhook/i,
    /callback/i,
    /notification/i,
    /stripe/i, // Payment provider
    /paypal/i,
    /bank/i,
    /payment.*provider/i
  ];

  // HMAC validation patterns
  private readonly hmacValidationPatterns = [
    /X-Signature/i,
    /X-Signature-256/i,
    /Authorization.*HMAC/i,
    /hmac.*verify/i,
    /crypto\.createHmac/i,
    /webhook.*signature/i
  ];

  // Timestamp validation patterns
  private readonly timestampPatterns = [
    /X-Timestamp/i,
    /X-Signature-Timestamp/i,
    /timestamp/i,
    /nonce/i,
    /Date/i
  ];

  // Replay protection patterns
  private readonly replayProtectionPatterns = [
    /replay/i,
    /window/i,
    /ttl/i,
    /cache/i,
    /redis.*set/i,
    /VAR_WEBHOOK_REPLAY_WINDOW/i
  ];

  async scan(): Promise<void> {
    console.log('🔍 Scanning webhook endpoints for HMAC validation...\n');

    const webhookFiles = await this.findWebhookFiles();
    console.log(`📁 Found ${webhookFiles.length} webhook-related files to scan\n`);

    for (const filePath of webhookFiles) {
      await this.analyzeWebhookFile(filePath);
    }

    this.reportResults();
  }

  private async findWebhookFiles(): Promise<string[]> {
    const patterns = [
      'services/*/src/**/*.controller.ts',
      'services/*/src/**/*.service.ts',
      'services/*/src/**/*.middleware.ts',
      'src/**/*.controller.ts',
      'src/**/*.service.ts',
      'src/**/*.middleware.ts'
    ];

    const allFiles: string[] = [];
    for (const pattern of patterns) {
      const files = await glob(pattern, {
        ignore: ['node_modules/**', 'dist/**', 'test/**', '**/*.spec.ts', '**/*.test.ts'],
        cwd: process.cwd()
      });
      allFiles.push(...files);
    }

    // Filter files that contain webhook-related content
    const webhookFiles: string[] = [];
    for (const file of allFiles) {
      try {
        const content = readFileSync(resolve(process.cwd(), file), 'utf-8');
        if (this.webhookPatterns.some(pattern => pattern.test(content))) {
          webhookFiles.push(file);
        }
      } catch (error) {
        // Skip files that can't be read
      }
    }

    return [...new Set(webhookFiles)].map(file => resolve(process.cwd(), file));
  }

  private async analyzeWebhookFile(filePath: string): Promise<void> {
    try {
      const content = readFileSync(filePath, 'utf-8');
      const lines = content.split('\n');

      // Find webhook endpoints
      const webhookEndpoints = this.findWebhookEndpoints(lines);

      for (const endpoint of webhookEndpoints) {
        this.validateWebhookSecurity(filePath, lines, endpoint);
      }
    } catch (error) {
      console.warn(`⚠️  Could not read webhook file: ${filePath}`);
    }
  }

  private findWebhookEndpoints(lines: string[]): Array<{ route: string; line: number }> {
    const endpoints: Array<{ route: string; line: number }> = [];

    lines.forEach((line, index) => {
      // Look for POST endpoints that might be webhooks
      const postMatch = line.match(/@Post\s*\(\s*['"]([^'"]*webhook[^'"]*)['"]\s*\)/i) ||
                       line.match(/@Post\s*\(\s*['"]([^'"]*callback[^'"]*)['"]\s*\)/i) ||
                       line.match(/@Post\s*\(\s*['"]([^'"]*notification[^'"]*)['"]\s*\)/i);

      if (postMatch) {
        endpoints.push({
          route: postMatch[1],
          line: index + 1
        });
      }

      // Also check for methods that handle webhooks
      if (this.webhookPatterns.some(pattern => pattern.test(line))) {
        const methodMatch = line.match(/(?:async\s+)?(\w+)\s*\(/);
        if (methodMatch && !endpoints.some(e => e.line === index + 1)) {
          endpoints.push({
            route: methodMatch[1], // Method name as identifier
            line: index + 1
          });
        }
      }
    });

    return endpoints;
  }

  private validateWebhookSecurity(filePath: string, lines: string[], endpoint: { route: string; line: number }): void {
    const nearbyLines = this.getNearbyLines(lines, endpoint.line, 30);
    const content = nearbyLines.join('\n');

    // Check for HMAC signature validation
    const hasSignatureValidation = this.hmacValidationPatterns.some(pattern => pattern.test(content));
    if (!hasSignatureValidation) {
      this.violations.push({
        file: filePath,
        endpoint: endpoint.route,
        line: endpoint.line,
        type: 'missing_signature',
        description: 'Webhook endpoint missing HMAC signature validation (X-Signature header)'
      });
    }

    // Check for timestamp validation
    const hasTimestampValidation = this.timestampPatterns.some(pattern => pattern.test(content));
    if (!hasTimestampValidation) {
      this.violations.push({
        file: filePath,
        endpoint: endpoint.route,
        line: endpoint.line,
        type: 'missing_timestamp',
        description: 'Webhook endpoint missing timestamp validation (X-Timestamp header)'
      });
    }

    // Check for replay attack protection
    const hasReplayProtection = this.replayProtectionPatterns.some(pattern => pattern.test(content));
    if (!hasReplayProtection) {
      this.violations.push({
        file: filePath,
        endpoint: endpoint.route,
        line: endpoint.line,
        type: 'missing_replay_check',
        description: 'Webhook endpoint missing replay attack protection (timestamp window check)'
      });
    }

    // Check for proper algorithm (should use SHA-256, not MD5/SHA-1)
    if (content.includes('md5') || content.includes('sha1') || content.includes('MD5') || content.includes('SHA1')) {
      this.violations.push({
        file: filePath,
        endpoint: endpoint.route,
        line: endpoint.line,
        type: 'weak_algorithm',
        description: 'Webhook using weak HMAC algorithm (MD5/SHA-1 instead of SHA-256)'
      });
    }
  }

  private getNearbyLines(lines: string[], centerLine: number, radius: number): string[] {
    const start = Math.max(0, centerLine - radius - 1);
    const end = Math.min(lines.length, centerLine + radius);
    return lines.slice(start, end);
  }

  private reportResults(): void {
    if (this.violations.length === 0) {
      console.log('✅ All webhook endpoints have proper HMAC validation!');
      console.log('🎉 Webhook HMAC guard passed successfully.\n');
      return;
    }

    console.log('❌ Found webhook security violations:');
    console.log('=====================================\n');

    // Group violations by type
    const violationsByType = this.violations.reduce((acc, violation) => {
      if (!acc[violation.type]) {
        acc[violation.type] = [];
      }
      acc[violation.type].push(violation);
      return acc;
    }, {} as Record<string, Violation[]>);

    for (const [type, violations] of Object.entries(violationsByType)) {
      const typeEmoji = {
        'missing_signature': '🔐',
        'missing_timestamp': '⏰',
        'missing_replay_check': '🔄',
        'weak_algorithm': '⚠️'
      }[type] || '❌';

      console.log(`${typeEmoji} ${type.replace(/_/g, ' ').toUpperCase()} (${violations.length}):`);
      console.log('-'.repeat(50));

      violations.forEach(violation => {
        console.log(`📄 ${violation.file}:${violation.line}`);
        console.log(`🔗 ${violation.endpoint}`);
        console.log(`💬 ${violation.description}\n`);
      });
    }

    console.log(`\n💡 Fix these violations by implementing:`);
    console.log(`   • HMAC-SHA256 signature validation`);
    console.log(`   • X-Signature-Timestamp header validation`);
    console.log(`   • Replay window check (VAR_WEBHOOK_REPLAY_WINDOW_SEC)`);
    console.log(`   • Strong cryptographic algorithms only`);

    console.log(`\n❌ ${this.violations.length} violations found. Webhook HMAC guard FAILED.\n`);
    process.exit(1);
  }
}

// Run the guard
async function main() {
  try {
    const guard = new WebhookHmacGuard();
    await guard.scan();
  } catch (error) {
    console.error('💥 Error running webhook HMAC guard:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

export { WebhookHmacGuard, Violation };
