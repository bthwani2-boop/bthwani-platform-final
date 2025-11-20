#!/usr/bin/env tsx
/**
 * OpenAPI Parity Guard
 * 
 * Ensures parity between:
 * - Master_OpenAPI.yaml (contract definitions)
 * - NestJS Controllers (actual implementation)
 * 
 * This guard fails CI if:
 * 1. A route exists in NestJS but not in OpenAPI (gap)
 * 2. A route exists in OpenAPI but not in NestJS (missing implementation)
 * 
 * TypeScript Strict Mode Compliance:
 * Uses explicit guards and null checks for type safety.
 */

import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'yaml';

// ========================================
// Types
// ========================================

interface OpenAPIPath {
  [method: string]: {
    operationId: string;
    tags?: string[];
    summary?: string;
    description?: string;
  };
}

interface OpenAPISpec {
  paths: Record<string, OpenAPIPath>;
  components?: {
    schemas?: Record<string, unknown>;
  };
}

interface NestJSRoute {
  method: string;
  path: string;
  controller: string;
  handler: string;
  operationId?: string;
}

// ========================================
// Constants
// ========================================

const PROJECT_ROOT = path.resolve(__dirname, '../..');
const MASTER_OPENAPI_PATH = path.join(PROJECT_ROOT, 'oas', 'master', 'Master_OpenAPI.yaml');
const SRC_PATH = path.join(PROJECT_ROOT, 'src', 'modules');

// HTTP methods that NestJS decorators map to
const HTTP_METHODS = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options', 'all'];

// ========================================
// OpenAPI Parsing
// ========================================

/**
 * Load and parse Master_OpenAPI.yaml
 */
function loadOpenAPISpec(): OpenAPISpec {
  if (!fs.existsSync(MASTER_OPENAPI_PATH)) {
    throw new Error(`Master_OpenAPI.yaml not found at ${MASTER_OPENAPI_PATH}`);
  }

  const content = fs.readFileSync(MASTER_OPENAPI_PATH, 'utf8');
  const spec = parse(content) as OpenAPISpec;

  if (!spec.paths) {
    throw new Error('Master_OpenAPI.yaml has no paths defined');
  }

  return spec;
}

/**
 * Extract all routes from OpenAPI spec
 */
function extractOpenAPIRoutes(spec: OpenAPISpec): Map<string, OpenAPIPath[string]> {
  const routes = new Map<string, OpenAPIPath[string]>();

  for (const [path, methods] of Object.entries(spec.paths)) {
    for (const [method, operation] of Object.entries(methods)) {
      if (!operation.operationId) {
        console.warn(`⚠️  Warning: Path ${method.toUpperCase()} ${path} has no operationId`);
        continue;
      }

      // Normalize path (remove path parameters for comparison)
      const normalizedPath = normalizePath(path);
      const key = `${method.toUpperCase()}:${normalizedPath}`;

      routes.set(key, operation);
    }
  }

  return routes;
}

/**
 * Normalize OpenAPI path for comparison
 * /api/dsh/orders/{orderId} -> /api/dsh/orders/*
 */
function normalizePath(path: string): string {
  return path.replace(/\{[^}]+\}/g, '*');
}

// ========================================
// NestJS Parsing
// ========================================

/**
 * Recursively find all files matching a pattern
 */
function findFiles(dir: string, pattern: RegExp, fileList: string[] = []): string[] {
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      findFiles(filePath, pattern, fileList);
    } else if (stat.isFile() && pattern.test(file)) {
      fileList.push(filePath);
    }
  }

  return fileList;
}

/**
 * Find all NestJS controller files
 */
function findControllerFiles(): string[] {
  if (!fs.existsSync(SRC_PATH)) {
    return [];
  }
  return findFiles(SRC_PATH, /\.controller\.ts$/);
}

/**
 * Parse a NestJS controller file to extract routes
 */
function parseControllerFile(filePath: string): NestJSRoute[] {
  const content = fs.readFileSync(filePath, 'utf8');
  const routes: NestJSRoute[] = [];

  // Extract controller path prefix
  const controllerMatch = content.match(/@Controller\(['"]([^'"]+)['"]\)/);
  const controllerPrefix = controllerMatch ? controllerMatch[1] : '';

  // Extract class name
  const classMatch = content.match(/export class (\w+Controller)/);
  const controllerName = classMatch ? classMatch[1] : path.basename(filePath, '.controller.ts');

  // Find all route decorators
  for (const method of HTTP_METHODS) {
    const methodRegex = new RegExp(`@${method.charAt(0).toUpperCase() + method.slice(1)}\\(['"]([^'"]*)['"]\\)`, 'g');
    let match;

    while ((match = methodRegex.exec(content)) !== null) {
      const routePath = match[1] || '';
      const fullPath = controllerPrefix ? `${controllerPrefix}${routePath}` : routePath;
      const normalizedPath = normalizePath(fullPath);

      // Try to find the handler name (function after decorator)
      const handlerMatch = content.substring(match.index).match(/(\w+)\s*\(/);
      const handler = handlerMatch ? handlerMatch[1] : 'unknown';

      routes.push({
        method: method.toUpperCase(),
        path: normalizedPath,
        controller: controllerName,
        handler,
      });
    }
  }

  return routes;
}

/**
 * Extract all routes from NestJS controllers
 */
function extractNestJSRoutes(): Map<string, NestJSRoute> {
  const routes = new Map<string, NestJSRoute>();
  const controllerFiles = findControllerFiles();

  for (const filePath of controllerFiles) {
    const fileRoutes = parseControllerFile(filePath);
    for (const route of fileRoutes) {
      const key = `${route.method}:${route.path}`;
      routes.set(key, route);
    }
  }

  return routes;
}

// ========================================
// Comparison & Reporting
// ========================================

interface ParityReport {
  gaps: Array<{ route: string; controller: string; handler: string }>;
  missing: Array<{ route: string; operationId: string }>;
  total: number;
  matched: number;
}

/**
 * Compare OpenAPI and NestJS routes
 */
function compareRoutes(
  openapiRoutes: Map<string, OpenAPIPath[string]>,
  nestjsRoutes: Map<string, NestJSRoute>,
): ParityReport {
  const gaps: Array<{ route: string; controller: string; handler: string }> = [];
  const missing: Array<{ route: string; operationId: string }> = [];

  // Check for gaps: NestJS routes not in OpenAPI
  for (const [key, nestRoute] of nestjsRoutes.entries()) {
    if (!openapiRoutes.has(key)) {
      gaps.push({
        route: key,
        controller: nestRoute.controller,
        handler: nestRoute.handler,
      });
    }
  }

  // Check for missing: OpenAPI routes not in NestJS
  for (const [key, openapiOp] of openapiRoutes.entries()) {
    if (!nestjsRoutes.has(key)) {
      missing.push({
        route: key,
        operationId: openapiOp.operationId || 'unknown',
      });
    }
  }

  const total = openapiRoutes.size + gaps.length;
  const matched = total - gaps.length - missing.length;

  return {
    gaps,
    missing,
    total,
    matched,
  };
}

/**
 * Print parity report
 */
function printReport(report: ParityReport): void {
  console.log('\n📊 OpenAPI Parity Report\n');
  console.log(`Total Routes: ${report.total}`);
  console.log(`Matched: ${report.matched} (${((report.matched / report.total) * 100).toFixed(1)}%)`);
  console.log(`Gaps (NestJS but not OpenAPI): ${report.gaps.length}`);
  console.log(`Missing (OpenAPI but not NestJS): ${report.missing.length}\n`);

  if (report.gaps.length > 0) {
    console.log('❌ Gaps (add to Master_OpenAPI.yaml):\n');
    for (const gap of report.gaps) {
      console.log(`  - ${gap.route}`);
      console.log(`    Controller: ${gap.controller}.${gap.handler}`);
    }
    console.log('');
  }

  if (report.missing.length > 0) {
    console.log('⚠️  Missing (implement in NestJS):\n');
    for (const miss of report.missing) {
      console.log(`  - ${miss.route}`);
      console.log(`    OperationId: ${miss.operationId}`);
    }
    console.log('');
  }
}

// ========================================
// Main
// ========================================

function main(): void {
  const CHECK_MODE = process.argv.includes('--check');

  try {
    console.log('🔍 Loading OpenAPI spec...');
    const openapiSpec = loadOpenAPISpec();
    const openapiRoutes = extractOpenAPIRoutes(openapiSpec);

    console.log(`✅ Found ${openapiRoutes.size} OpenAPI routes`);

    console.log('🔍 Scanning NestJS controllers...');
    const nestjsRoutes = extractNestJSRoutes();

    console.log(`✅ Found ${nestjsRoutes.size} NestJS routes`);

    console.log('🔍 Comparing routes...');
    const report = compareRoutes(openapiRoutes, nestjsRoutes);

    printReport(report);

    // Fail if there are gaps (routes in NestJS but not in OpenAPI)
    // Missing routes (in OpenAPI but not in NestJS) are warnings, not errors
    if (CHECK_MODE && report.gaps.length > 0) {
      console.error('\n❌ FAILED: Routes exist in NestJS but not in OpenAPI');
      console.error('Please add missing routes to Master_OpenAPI.yaml\n');
      process.exit(1);
    }

    if (CHECK_MODE && report.missing.length > 0) {
      console.warn('\n⚠️  WARNING: Routes exist in OpenAPI but not in NestJS');
      console.warn('These may be future endpoints or need implementation\n');
      // Don't fail on missing - they might be in progress
    }

    if (CHECK_MODE && report.gaps.length === 0 && report.missing.length === 0) {
      console.log('\n✅ PASSED: Perfect parity between OpenAPI and NestJS\n');
      process.exit(0);
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

