#!/usr/bin/env node

/**
 * Guard Script: Routes Parity Check & Report Generator
 * 
 * Enhanced version for Wave-1:
 * - Extracts routes from both OpenAPI specs and NestJS controllers
 * - Generates detailed CSV report: parity/OAS_PARITY_REPORT.csv
 * - Generates summary CSV report: parity/OAS_PARITY_SUMMARY.csv
 * - Supports --mode=report for report-only mode (no CI failure)
 * 
 * Checks:
 * - OpenAPI routes match actual code routes
 * - No orphaned routes in code (implemented_only)
 * - No missing routes in OpenAPI (documented_only)
 * - Path parameter mismatches (mismatch)
 */

import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { parse } from 'yaml';
import { glob } from 'glob';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = join(__dirname, '..');

const OPENAPI_DIR = join(PROJECT_ROOT, 'oas/services');
const CODE_DIR = join(PROJECT_ROOT, 'services');
const MASTER_OPENAPI = join(PROJECT_ROOT, 'oas/Master_OpenAPI.yaml');
const PARITY_DIR = join(PROJECT_ROOT, 'parity');

// Service codes to analyze
const SERVICES = [
  'dsh', 'amn', 'arb', 'knz', 'esf', 'snd', 'mrf', 'kwd', 'wlt', 'fin', 'hr', 'partner', 'assets'
];


// HTTP methods to check
const HTTP_METHODS = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options'];

const args = process.argv.slice(2);
const isReportMode = args.includes('--mode=report') || args.includes('--report');
const modeArg = args.find((arg) => arg.startsWith('--mode=') && !arg.includes('report'));
const envMode = (process.env.GUARDS_MODE || 'warn').toLowerCase();
const normalizedModeCandidate = isReportMode
  ? 'report'
  : (modeArg ? modeArg.split('=')[1].toLowerCase() : envMode);
const guardMode = ['warn', 'fail', 'report'].includes(normalizedModeCandidate)
  ? normalizedModeCandidate
  : 'warn';

const servicesArg = args.find((arg) => arg.startsWith('--services='));
const envServices = process.env.SSOT_SERVICES;
const parseServices = (value) =>
  value
    .split(',')
    .map((service) => service.trim().toLowerCase())
    .filter((service) => service && SERVICES.includes(service));
const targetServices = servicesArg
  ? parseServices(servicesArg.split('=')[1])
  : envServices
  ? parseServices(envServices)
  : SERVICES;

/**
 * Normalize path for comparison (replace path parameters with *)
 * Handles both OpenAPI format ({param}) and NestJS format (:param)
 * /api/dsh/orders/{order_id} -> /api/dsh/orders/*
 * /api/dsh/orders/:order_id -> /api/dsh/orders/*
 * wallet/transfers -> /wallet/transfers (add leading / if missing)
 */
function normalizePath(path) {
  // Ensure leading slash for consistent comparison
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return normalized
    .replace(/\{[^}]+\}/g, '*')  // OpenAPI format: {param}
    .replace(/:[^\/]+/g, '*');    // NestJS format: :param
}

/**
 * Extract service code from OpenAPI path
 * Maps path prefixes to service codes (handles aliases like /kawader -> kwd)
 * /api/dsh/orders -> dsh
 * /api/wlt/accounts -> wlt
 * /api/kawader/search -> kwd
 */
function extractServiceCodeFromPath(path) {
  // Path prefix to service code mapping (handles aliases)
  const pathToServiceMap = {
    'dls': 'dsh',
    'dsh': 'dsh',
    'wlt': 'wlt',
    'wallet': 'wlt',
    'subscriptions': 'wlt',  // WLT subscriptions routes
    'pay': 'wlt',  // WLT payment provider routes
    'kawader': 'kwd',
    'kwd': 'kwd',
    'amn': 'amn',
    'arb': 'arb',
    'knz': 'knz',
    'esf': 'esf',
    'snd': 'snd',
    'mrf': 'mrf',
    'fin': 'fin',
    'hr': 'hr',
    'partner': 'partner',
    'assets': 'assets',
  };
  
  // Handle paths like /api/dls/categories or /dls/orders
  // Extract the service code (dls, wlt, etc.) not 'api'
  const parts = path.split('/').filter(p => p);
  let servicePrefix = null;
  
  // If path starts with /api/, skip 'api' and get the next segment
  if (parts[0] === 'api' && parts.length > 1) {
    servicePrefix = parts[1];
  } else {
    servicePrefix = parts[0];
  }
  
  return servicePrefix ? (pathToServiceMap[servicePrefix] || servicePrefix) : null;
}

/**
 * Extract routes from OpenAPI spec (service-specific or Master)
 */
async function extractOpenAPIRoutes(serviceCode, useMaster = false) {
  const routes = new Map(); // key: "METHOD normalized_path", value: { method, path, normalized_path, operationId }
  
  let filePath;
  if (useMaster) {
    filePath = MASTER_OPENAPI;
  } else {
    filePath = join(OPENAPI_DIR, serviceCode, 'openapi.yaml');
  }
  
  try {
    const content = readFileSync(filePath, 'utf-8');
    const spec = parse(content);
    
    if (!spec.paths) {
      return routes;
    }
    
    for (const [pathStr, pathItem] of Object.entries(spec.paths)) {
      if (!pathItem || typeof pathItem !== 'object') continue;
      
      // Skip if this path doesn't belong to this service
      if (!useMaster) {
        const pathServiceCode = extractServiceCodeFromPath(pathStr);
        if (pathServiceCode !== serviceCode) continue;
      } else {
        // When using Master, filter by service prefix in path
        const pathServiceCode = extractServiceCodeFromPath(pathStr);
        if (pathServiceCode !== serviceCode) continue;
      }
      
      for (const method of HTTP_METHODS) {
        const operation = pathItem[method];
        if (!operation) continue;
        
        const normalizedPath = normalizePath(pathStr);
        const key = `${method.toUpperCase()} ${normalizedPath}`;
        
        routes.set(key, {
          method: method.toUpperCase(),
          path: pathStr,
          normalized_path: normalizedPath,
          operationId: operation.operationId || `${method}_${pathStr.replace(/\//g, '_')}`,
          tags: operation.tags || [],
        });
      }
    }
  } catch (error) {
    // File might not exist or parsing error
    if (!useMaster) {
      // Try Master as fallback
      return await extractOpenAPIRoutes(serviceCode, true);
  }
}

  return routes;
}

/**
 * Extract routes from NestJS controllers
 */
async function extractCodeRoutes(serviceCode) {
  const routes = new Map(); // key: "METHOD normalized_path", value: { method, path, normalized_path, controller, handler }
  
  try {
    // Look for controllers in services/srv-{code}/src/**/*.controller.ts (all subdirectories)
    const controllerFiles = await glob(`${CODE_DIR}/srv-${serviceCode}/src/**/*.controller.ts`);
    
    for (const file of controllerFiles) {
      const content = readFileSync(file, 'utf-8');
      const controllerName = file.split('/').pop().replace('.controller.ts', '');
      
      // Extract @Controller('prefix')
      const controllerMatch = content.match(/@Controller\(['"]([^'"]+)['"]\)/);
      const controllerPrefix = controllerMatch ? controllerMatch[1] : '';
      
      // Extract HTTP method decorators: @Get(), @Post('path'), etc.
      const methodDecorators = [
        ...content.matchAll(/@(Get|Post|Put|Patch|Delete|Head|Options)\(['"]?([^'"()]*)?['"]?\)/g)
      ];
      
      for (const match of methodDecorators) {
        const method = match[1].toUpperCase();
        const routePath = match[2] || '';
        const fullPath = controllerPrefix ? `/${controllerPrefix}${routePath ? '/' + routePath : ''}`.replace(/\/+/g, '/') : routePath;
        
        // Normalize path
        const normalizedPath = normalizePath(fullPath);
        const key = `${method} ${normalizedPath}`;
        
        // Extract handler name
        const handlerMatch = content.substring(content.indexOf(match[0])).match(/(?:async\s+)?(\w+)\s*\(/);
        const handler = handlerMatch ? handlerMatch[1] : 'unknown';
        
        routes.set(key, {
          method,
          path: fullPath,
          normalized_path: normalizedPath,
          controller: controllerName,
          handler,
        });
      }
    }
  } catch (error) {
    // Service might not be implemented yet or no controllers
  }
  
  return routes;
}

/**
 * Compare routes and generate parity report
 */
function compareRoutes(openAPIRoutes, codeRoutes, serviceCode) {
  const report = [];
  const summary = {
    service_code: serviceCode,
    count_ok: 0,
    count_implemented_only: 0,
    count_documented_only: 0,
    count_mismatch: 0,
  };
  
  // Check routes in code (implemented)
  for (const [key, codeRoute] of codeRoutes) {
    const openAPIRoute = openAPIRoutes.get(key);
    
    if (openAPIRoute) {
      // Match found - check for parameter mismatches
      const pathMatch = codeRoute.path === openAPIRoute.path;
      const normalizedMatch = codeRoute.normalized_path === openAPIRoute.normalized_path;
      
      if (pathMatch) {
        // Perfect match (same path format)
        report.push({
          service_code: serviceCode,
          source: 'ok',
          method: codeRoute.method,
          path: codeRoute.path,
          normalized_path: codeRoute.normalized_path,
          status: 'ok',
          notes: `operationId: ${openAPIRoute.operationId}`,
        });
        summary.count_ok++;
      } else if (normalizedMatch) {
        // Normalized match (same route, different path parameter format)
        // This is OK - OpenAPI uses {param}, NestJS uses :param
        report.push({
          service_code: serviceCode,
          source: 'ok',
          method: codeRoute.method,
          path: codeRoute.path,
          normalized_path: codeRoute.normalized_path,
          status: 'ok',
          notes: `operationId: ${openAPIRoute.operationId} (format: code uses ${codeRoute.path.includes(':') ? ':param' : '{param'}, oas uses ${openAPIRoute.path.includes('{') ? '{param}' : ':param'})`,
        });
        summary.count_ok++;
      } else {
        // Mismatch: different normalized paths (actual route mismatch)
        report.push({
          service_code: serviceCode,
          source: 'code',
          method: codeRoute.method,
          path: codeRoute.path,
          normalized_path: codeRoute.normalized_path,
          status: 'mismatch',
          notes: `Path mismatch: code="${codeRoute.path}" (normalized: ${codeRoute.normalized_path}) vs oas="${openAPIRoute.path}" (normalized: ${openAPIRoute.normalized_path})`,
        });
        summary.count_mismatch++;
      }
    } else {
      // Route in code but not in OpenAPI
      report.push({
        service_code: serviceCode,
        source: 'code',
        method: codeRoute.method,
        path: codeRoute.path,
        normalized_path: codeRoute.normalized_path,
        status: 'implemented_only',
        notes: `Controller: ${codeRoute.controller}, Handler: ${codeRoute.handler}`,
      });
      summary.count_implemented_only++;
    }
  }
  
  // Check routes in OpenAPI (documented)
  for (const [key, openAPIRoute] of openAPIRoutes) {
    if (!codeRoutes.has(key)) {
      // Route in OpenAPI but not in code
      report.push({
        service_code: serviceCode,
        source: 'oas',
        method: openAPIRoute.method,
        path: openAPIRoute.path,
        normalized_path: openAPIRoute.normalized_path,
        status: 'documented_only',
        notes: `operationId: ${openAPIRoute.operationId}`,
      });
      summary.count_documented_only++;
    }
  }
  
  // Calculate parity ratio
  const totalImplemented = summary.count_ok + summary.count_implemented_only + summary.count_mismatch;
  summary.parity_ratio = totalImplemented > 0 
    ? (summary.count_ok / totalImplemented).toFixed(4) 
    : '0.0000';
  
  return { report, summary };
}

/**
 * Write CSV file
 */
function writeCSV(filePath, headers, rows) {
  // Ensure directory exists
  mkdirSync(dirname(filePath), { recursive: true });
  
  const csvLines = [headers.join(',')];
  
  for (const row of rows) {
    const values = headers.map(header => {
      const value = row[header] ?? '';
      const valueStr = String(value);
      // Escape commas and quotes
      if (valueStr.includes(',') || valueStr.includes('"') || valueStr.includes('\n')) {
        return `"${valueStr.replace(/"/g, '""')}"`;
      }
      return valueStr;
    });
    csvLines.push(values.join(','));
  }
  
  writeFileSync(filePath, csvLines.join('\n') + '\n', 'utf-8');
}

/**
 * Main function
 */
async function main() {
  const useMaster = args.includes('--master');
  const isReportMode = guardMode === 'report';
  
  // Determine file suffixes based on mode
  const reportSuffix = useMaster ? '_MASTER' : '';
  const summarySuffix = useMaster ? '_MASTER' : '';
  const markdownSuffix = useMaster ? '_MASTER' : '_AFTER_SCAN';
  
  console.log(
    `🔍 Starting Routes Parity Check (mode: ${guardMode}${
      useMaster ? ', using Master OpenAPI' : ''
    })...`
  );
  
  const allReports = [];
  const allSummaries = [];
  
  for (const service of targetServices) {
    console.log(`📋 Processing service: ${service.toUpperCase()}`);
    
    const openAPIRoutes = await extractOpenAPIRoutes(service, useMaster);
    const codeRoutes = await extractCodeRoutes(service);
    
    console.log(`   - OpenAPI routes: ${openAPIRoutes.size}`);
    console.log(`   - Code routes: ${codeRoutes.size}`);
    
    const { report, summary } = compareRoutes(openAPIRoutes, codeRoutes, service);
    allReports.push(...report);
    allSummaries.push(summary);
    
    console.log(`   - OK: ${summary.count_ok}, Implemented-only: ${summary.count_implemented_only}, Documented-only: ${summary.count_documented_only}, Mismatch: ${summary.count_mismatch}`);
    console.log(`   - Parity ratio: ${summary.parity_ratio}\n`);
  }
  
  // Generate detailed report CSV
  const reportHeaders = ['service_code', 'source', 'method', 'path', 'normalized_path', 'status', 'notes'];
  const reportPath = join(PARITY_DIR, `OAS_PARITY_REPORT${reportSuffix}.csv`);
  writeCSV(reportPath, reportHeaders, allReports);
  console.log(`✅ Generated detailed report: ${reportPath}`);
  
  // Generate summary CSV
  const summaryHeaders = ['service_code', 'count_ok', 'count_implemented_only', 'count_documented_only', 'count_mismatch', 'parity_ratio'];
  const summaryPath = join(PARITY_DIR, `OAS_PARITY_SUMMARY${summarySuffix}.csv`);
  writeCSV(summaryPath, summaryHeaders, allSummaries);
  console.log(`✅ Generated summary report: ${summaryPath}`);
  
  // Generate markdown summary
  const markdownPath = join(PARITY_DIR, `PARITY_STATE${markdownSuffix}.md`);
  const title = useMaster ? 'Master OpenAPI - OpenAPI Bridge v2' : 'After Scan - OpenAPI Bridge v2';
  const version = useMaster ? 'Wave-3 Master OpenAPI' : 'Wave-1 Scan Results';
  const status = useMaster ? 'نتائج المسح النهائي مقابل Master OpenAPI' : 'نتائج المسح الأولي';
  
  let markdown = `# Parity State ${useMaster ? '- Master OpenAPI' : 'After Scan'} - OpenAPI Bridge v2

**تاريخ المسح:** ${new Date().toISOString().split('T')[0]}  
**النسخة:** ${version}  
**الحالة:** ${status}

---

## ملخص عام

| Service Code | OK | Implemented Only | Documented Only | Mismatch | Parity Ratio |
|-------------|----|------------------|-----------------|----------|--------------|
`;
  
  for (const summary of allSummaries) {
    markdown += `| ${summary.service_code.toUpperCase()} | ${summary.count_ok} | ${summary.count_implemented_only} | ${summary.count_documented_only} | ${summary.count_mismatch} | ${summary.parity_ratio} |\n`;
  }
  
  markdown += '\n---\n\n## تفاصيل لكل خدمة\n\n';
  
  // Priority classification
  const priorityA = ['dsh', 'fin', 'hr', 'arb', 'snd', 'amn'];
  const priorityB = ['knz', 'kwd', 'mrf', 'esf', 'wlt'];
  
  markdown += '### Priority-A (حرجة وParity ضعيف)\n\n';
  for (const summary of allSummaries) {
    if (priorityA.includes(summary.service_code)) {
      markdown += `#### SRV-${summary.service_code.toUpperCase()}-01\n\n`;
      markdown += `- **OK:** ${summary.count_ok}\n`;
      markdown += `- **Implemented Only:** ${summary.count_implemented_only}\n`;
      markdown += `- **Documented Only:** ${summary.count_documented_only}\n`;
      markdown += `- **Mismatch:** ${summary.count_mismatch}\n`;
      markdown += `- **Parity Ratio:** ${summary.parity_ratio}\n\n`;
    }
  }
  
  markdown += '### Priority-B (Parity شبه مكتملة)\n\n';
  for (const summary of allSummaries) {
    if (priorityB.includes(summary.service_code)) {
      markdown += `#### SRV-${summary.service_code.toUpperCase()}-01\n\n`;
      markdown += `- **OK:** ${summary.count_ok}\n`;
      markdown += `- **Implemented Only:** ${summary.count_implemented_only}\n`;
      markdown += `- **Documented Only:** ${summary.count_documented_only}\n`;
      markdown += `- **Mismatch:** ${summary.count_mismatch}\n`;
      markdown += `- **Parity Ratio:** ${summary.parity_ratio}\n\n`;
    }
  }
  
  markdown += '### خدمات أخرى\n\n';
  for (const summary of allSummaries) {
    if (!priorityA.includes(summary.service_code) && !priorityB.includes(summary.service_code)) {
      markdown += `#### SRV-${summary.service_code.toUpperCase()}-01\n\n`;
      markdown += `- **OK:** ${summary.count_ok}\n`;
      markdown += `- **Implemented Only:** ${summary.count_implemented_only}\n`;
      markdown += `- **Documented Only:** ${summary.count_documented_only}\n`;
      markdown += `- **Mismatch:** ${summary.count_mismatch}\n`;
      markdown += `- **Parity Ratio:** ${summary.parity_ratio}\n\n`;
    }
  }
  
  markdown += `---

**تم إنشاء التقارير:**
- \`parity/OAS_PARITY_REPORT${reportSuffix}.csv\` - تقرير مفصل لكل route
- \`parity/OAS_PARITY_SUMMARY${summarySuffix}.csv\` - ملخص per-service
- \`parity/PARITY_STATE${markdownSuffix}.md\` - هذا الملف

**آخر تحديث:** ${new Date().toISOString()}  
**المسؤول:** ${version} - OpenAPI Bridge v2
`;
  
  writeFileSync(markdownPath, markdown, 'utf-8');
  console.log(`✅ Generated markdown summary: ${markdownPath}\n`);
  
  // Count totals
  const totalOk = allSummaries.reduce((sum, s) => sum + s.count_ok, 0);
  const totalImplementedOnly = allSummaries.reduce((sum, s) => sum + s.count_implemented_only, 0);
  const totalDocumentedOnly = allSummaries.reduce((sum, s) => sum + s.count_documented_only, 0);
  const totalMismatch = allSummaries.reduce((sum, s) => sum + s.count_mismatch, 0);
  const totalBackendOnly = allReports.filter((row) => row.status === 'implemented_only').length;
  const serviceList = targetServices.map((s) => s.toUpperCase()).join(', ');
  
  console.log('📊 Summary:');
  console.log(`   - Total OK: ${totalOk}`);
  console.log(`   - Total Implemented-only: ${totalImplementedOnly}`);
  console.log(`   - Total Documented-only: ${totalDocumentedOnly}`);
  console.log(`   - Total Mismatch: ${totalMismatch}\n`);
  console.log(`   - Services evaluated: ${serviceList}`);
  console.log(`   - Guard mode: ${guardMode}`);
  console.log(`   - Backend-only count: ${totalBackendOnly}\n`);
  
  if (guardMode === 'report') {
    console.log('✅ Report mode - no CI failure');
    process.exit(0);
  }

  const hasErrors = guardMode === 'fail' && totalBackendOnly > 0;
  if (hasErrors) {
    console.error(
      '❌ Guard mode is fail and backend-only operations still exist. Please add traces or list them as official exceptions.'
    );
    process.exit(1);
  }

  console.log('✅ Routes parity check passed');
  process.exit(0);
}

main().catch(error => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});
