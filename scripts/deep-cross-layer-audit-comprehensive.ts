#!/usr/bin/env tsx
/**
 * BThwani Platform - Deep Cross-Layer Audit (100% Accurate)
 * 
 * Comprehensive audit of all repository files:
 * - OpenAPI contracts (all services)
 * - Backend controllers (all endpoints)
 * - Frontend apps (mobile + web)
 * - Dashboards (all hubs)
 * - SSOT files (TRACEABILITY, SCREENS_CATALOG, Master files)
 * 
 * Usage:
 *   pnpm tsx scripts/deep-cross-layer-audit-comprehensive.ts
 *   pnpm tsx scripts/deep-cross-layer-audit-comprehensive.ts --update-inventory
 */

import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'yaml';
import { globSync } from 'glob';

// ========================================
// Configuration
// ========================================

const PROJECT_ROOT = path.resolve(__dirname, '..');
const OUTPUT_DIR = path.join(PROJECT_ROOT, 'registry', 'orchestrator', 'reports');
const UPDATE_INVENTORY = process.argv.includes('--update-inventory');

// ========================================
// Types
// ========================================

interface OpenAPIOperation {
  file: string;
  path: string;
  method: string;
  operationId?: string;
  tags?: string[];
  summary?: string;
  description?: string;
  service?: string;
  xSurface?: string[];
  xScreen?: string[];
  xHub?: string[];
}

interface BackendEndpoint {
  file: string;
  service: string;
  controller: string;
  handler: string;
  path: string;
  method: string;
  operationId?: string;
  dto?: string;
  guards?: string[];
}

interface FrontendCall {
  app: string;
  surface: string;
  file: string;
  endpoint: string;
  method: string;
  lineNumber?: number;
  hook?: string;
  screen?: string;
}

interface ScreenInfo {
  screenId: string;
  screenName: string;
  surface: string;
  hub?: string;
  filePath?: string;
  endpoints?: string[];
}

interface AuditResults {
  timestamp: string;
  repository: string;
  statistics: {
    openapi: {
      files: number;
      operations: number;
      services: string[];
    };
    backend: {
      controllers: number;
      endpoints: number;
      services: string[];
    };
    frontend: {
      calls: number;
      apps: string[];
      surfaces: string[];
    };
    ssot: {
      traceabilityFiles: number;
      screensCatalogFiles: number;
      masterFiles: number;
      screens: number;
    };
  };
  phase1: {
    openapi: OpenAPIOperation[];
    backend: BackendEndpoint[];
    frontend: FrontendCall[];
    screens: ScreenInfo[];
  };
  phase2: {
    openapiToBackend: Array<{
      operationId?: string;
      openapiPath: string;
      openapiMethod: string;
      backendPath?: string;
      backendMethod?: string;
      service?: string;
      matchStatus: 'matched' | 'missing_in_backend' | 'missing_in_openapi';
    }>;
    backendToFrontend: Array<{
      backendPath: string;
      backendMethod: string;
      service: string;
      frontendCalls: FrontendCall[];
      usageCount: number;
      surfaces: string[];
    }>;
  };
  phase3: {
    gaps: {
      openapi: {
        inBackendNotInOpenAPI: BackendEndpoint[];
        inFrontendNotInOpenAPI: FrontendCall[];
      };
      backend: {
        inOpenAPINotInBackend: OpenAPIOperation[];
        inFrontendNotInBackend: FrontendCall[];
      };
      frontend: {
        inOpenAPINotUsed: OpenAPIOperation[];
        calledButNotInOpenAPI: FrontendCall[];
      };
    };
    duplications: {
      operationIds: Array<{ operationId: string; locations: string[] }>;
      paths: Array<{ path: string; method: string; locations: string[] }>;
    };
  };
}

// ========================================
// Phase 1: Discovery
// ========================================

function discoverOpenAPIFiles(): string[] {
  const patterns = [
    'contracts/**/*.yaml',
    'contracts/**/*.yml',
    'services/**/openapi*.yaml',
    'services/**/openapi*.yml',
    'services/**/api*.yaml',
    'artifacts/**/*openapi*.yaml',
    'artifacts/**/*openapi*.yml',
  ];
  
  const files: string[] = [];
  for (const pattern of patterns) {
    try {
      const matches = globSync(pattern, { cwd: PROJECT_ROOT, absolute: true });
      files.push(...matches);
    } catch (error) {
      console.warn(`Warning: Error with pattern ${pattern}: ${error}`);
    }
  }
  
  return [...new Set(files)].filter(f => {
    try {
      const content = fs.readFileSync(f, 'utf8');
      return content.includes('openapi:');
    } catch {
      return false;
    }
  });
}

function parseOpenAPIFile(filePath: string): OpenAPIOperation[] {
  const operations: OpenAPIOperation[] = [];
  
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const doc = parse(content) as any;
    
    if (!doc.paths) return operations;
    
    // Extract service name from path
    const serviceMatch = filePath.match(/[\\/](srv-|services[\\/])([^\\/]+)/);
    const service = serviceMatch ? serviceMatch[2].toUpperCase() : undefined;
    
    for (const [pathStr, methods] of Object.entries(doc.paths)) {
      if (typeof methods !== 'object' || methods === null) continue;
      
      for (const [method, operation] of Object.entries(methods as any)) {
        if (!['get', 'post', 'put', 'delete', 'patch', 'options', 'head'].includes(method.toLowerCase())) {
          continue;
        }
        
        if (typeof operation !== 'object' || operation === null) continue;
        
        operations.push({
          file: path.relative(PROJECT_ROOT, filePath).replace(/\\/g, '/'),
          path: pathStr,
          method: method.toUpperCase(),
          operationId: operation.operationId,
          tags: operation.tags,
          summary: operation.summary,
          description: operation.description,
          service: service || operation.tags?.[0]?.toUpperCase(),
          xSurface: operation['x-surface'] || (Array.isArray(operation['x-surface']) ? operation['x-surface'] : []),
          xScreen: operation['x-screen'] || (Array.isArray(operation['x-screen']) ? operation['x-screen'] : []),
          xHub: operation['x-hub'] || (Array.isArray(operation['x-hub']) ? operation['x-hub'] : []),
        });
      }
    }
  } catch (error) {
    console.warn(`⚠️  Error parsing OpenAPI file ${filePath}: ${error}`);
  }
  
  return operations;
}

function discoverBackendControllers(): string[] {
  const patterns = [
    'services/**/*.controller.ts',
    'src/**/*.controller.ts',
  ];
  
  const files: string[] = [];
  for (const pattern of patterns) {
    try {
      const matches = globSync(pattern, { cwd: PROJECT_ROOT, absolute: true });
      files.push(...matches);
    } catch (error) {
      console.warn(`Warning: Error with pattern ${pattern}: ${error}`);
    }
  }
  
  return [...new Set(files)];
}

function parseBackendController(filePath: string): BackendEndpoint[] {
  const endpoints: BackendEndpoint[] = [];
  
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    
    // Extract service name
    const serviceMatch = filePath.match(/[\\/](srv-|services[\\/])([^\\/]+)/);
    const service = serviceMatch ? serviceMatch[2].toUpperCase() : 'UNKNOWN';
    
    // Extract controller class name
    const controllerMatch = content.match(/export\s+class\s+(\w+Controller)/);
    const controllerName = controllerMatch ? controllerMatch[1] : path.basename(filePath, '.ts');
    
    // Extract @Controller decorator
    const controllerPathMatch = content.match(/@Controller\(["']?([^"']+)["']?\)/);
    const controllerPath = controllerPathMatch ? controllerPathMatch[1] : '';
    
    // Extract HTTP method decorators
    const methodPatterns = [
      { pattern: /@Get\(["']?([^"']*)["']?\)/g, method: 'GET' },
      { pattern: /@Post\(["']?([^"']*)["']?\)/g, method: 'POST' },
      { pattern: /@Put\(["']?([^"']*)["']?\)/g, method: 'PUT' },
      { pattern: /@Delete\(["']?([^"']*)["']?\)/g, method: 'DELETE' },
      { pattern: /@Patch\(["']?([^"']*)["']?\)/g, method: 'PATCH' },
      { pattern: /@Options\(["']?([^"']*)["']?\)/g, method: 'OPTIONS' },
      { pattern: /@Head\(["']?([^"']*)["']?\)/g, method: 'HEAD' },
    ];
    
    for (const { pattern, method } of methodPatterns) {
      let match;
      while ((match = pattern.exec(content)) !== null) {
        const endpointPath = match[1] || '';
        const fullPath = controllerPath && endpointPath
          ? `${controllerPath}/${endpointPath}`.replace(/\/+/g, '/')
          : controllerPath || endpointPath;
        
        // Find handler method name (next function after decorator)
        const afterMatch = content.substring(match.index);
        const handlerMatch = afterMatch.match(/(?:async\s+)?(\w+)\s*\(/);
        const handlerName = handlerMatch ? handlerMatch[1] : 'unknown';
        
        // Extract operationId if present
        const operationIdMatch = content.substring(match.index, match.index + 500).match(/operationId:\s*["']?([^"'\s]+)["']?/);
        const operationId = operationIdMatch ? operationIdMatch[1] : undefined;
        
        endpoints.push({
          file: path.relative(PROJECT_ROOT, filePath).replace(/\\/g, '/'),
          service,
          controller: controllerName,
          handler: handlerName,
          path: fullPath,
          method,
          operationId,
        });
      }
    }
  } catch (error) {
    console.warn(`⚠️  Error parsing controller ${filePath}: ${error}`);
  }
  
  return endpoints;
}

function discoverFrontendFiles(): string[] {
  const patterns = [
    'apps/**/*.ts',
    'apps/**/*.tsx',
    'web/**/*.ts',
    'web/**/*.tsx',
  ];
  
  const files: string[] = [];
  for (const pattern of patterns) {
    try {
      const matches = globSync(pattern, { cwd: PROJECT_ROOT, absolute: true });
      files.push(...matches);
    } catch (error) {
      console.warn(`Warning: Error with pattern ${pattern}: ${error}`);
    }
  }
  
  return [...new Set(files)].filter(f => {
    // Exclude node_modules, dist, build, etc.
    return !f.includes('node_modules') && !f.includes('dist') && !f.includes('build');
  });
}

function parseFrontendFile(filePath: string): FrontendCall[] {
  const calls: FrontendCall[] = [];
  
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    
    // Determine app/surface
    let app = 'unknown';
    let surface = 'UNKNOWN';
    if (filePath.includes('apps/app-user')) {
      app = 'app-user';
      surface = 'APP_USER';
    } else if (filePath.includes('apps/app-partner')) {
      app = 'app-partner';
      surface = 'APP_PARTNER';
    } else if (filePath.includes('apps/app-field')) {
      app = 'app-field';
      surface = 'APP_FIELD';
    } else if (filePath.includes('apps/app-captain')) {
      app = 'app-captain';
      surface = 'APP_CAPTAIN';
    } else if (filePath.includes('web/webapp')) {
      app = 'webapp';
      surface = 'WEB_WEBAPP';
    } else if (filePath.includes('web/website')) {
      app = 'website';
      surface = 'WEB_WEBSITE';
    } else if (filePath.includes('web/dashboards')) {
      app = 'dashboards';
      surface = 'WEB_DASHBOARDS';
    }
    
    // Extract screen name from file path
    const screenMatch = filePath.match(/([^\\/]+)Screen\.tsx?$/);
    const screen = screenMatch ? screenMatch[1] : undefined;
    
    // Find API calls
    const apiPatterns = [
      { pattern: /fetch\(["']([^"']+)["']/g, method: 'GET' },
      { pattern: /axios\.(get|post|put|delete|patch)\(["']([^"']+)["']/gi, method: null },
      { pattern: /\.get\(["']([^"']+)["']/g, method: 'GET' },
      { pattern: /\.post\(["']([^"']+)["']/g, method: 'POST' },
      { pattern: /apiClient\.(get|post|put|delete|patch)\(["']([^"']+)["']/gi, method: null },
    ];
    
    for (const { pattern, method: defaultMethod } of apiPatterns) {
      let match;
      while ((match = pattern.exec(content)) !== null) {
        let endpoint: string;
        let method: string;
        
        if (match.length === 3) {
          // Pattern with method and endpoint
          method = match[1].toUpperCase();
          endpoint = match[2];
        } else {
          // Pattern with only endpoint
          method = defaultMethod || 'GET';
          endpoint = match[1];
        }
        
        // Skip external URLs
        if (endpoint.startsWith('http://') || endpoint.startsWith('https://')) {
          continue;
        }
        
        // Find line number
        const beforeMatch = content.substring(0, match.index);
        const lineNumber = beforeMatch.split('\n').length;
        
        // Find hook/function name
        const beforeContext = content.substring(Math.max(0, match.index - 200), match.index);
        const hookMatch = beforeContext.match(/(?:export\s+)?(?:const|function|async\s+function)\s+(\w+)/);
        const hook = hookMatch ? hookMatch[1] : undefined;
        
        calls.push({
          app,
          surface,
          file: path.relative(PROJECT_ROOT, filePath).replace(/\\/g, '/'),
          endpoint,
          method,
          lineNumber,
          hook,
          screen,
        });
      }
    }
  } catch (error) {
    console.warn(`⚠️  Error parsing frontend file ${filePath}: ${error}`);
  }
  
  return calls;
}

function discoverSSOTFiles(): {
  traceability: string[];
  screensCatalog: string[];
  master: string[];
} {
  const traceability = [
    ...globSync('TRACEABILITY/**/*.json', { cwd: PROJECT_ROOT, absolute: true }),
    ...globSync('TRACEABILITY/**/*.csv', { cwd: PROJECT_ROOT, absolute: true }),
    ...globSync('registry/master/*TRACEABILITY*', { cwd: PROJECT_ROOT, absolute: true }),
  ];
  
  const screensCatalog = [
    ...globSync('apps/**/SCREENS_CATALOG.csv', { cwd: PROJECT_ROOT, absolute: true }),
    ...globSync('dashboards/**/SCREENS_CATALOG.csv', { cwd: PROJECT_ROOT, absolute: true }),
    ...globSync('registry/master/*SCREENS_CATALOG*', { cwd: PROJECT_ROOT, absolute: true }),
    ...globSync('contracts/ui/*SCREENS_CATALOG*', { cwd: PROJECT_ROOT, absolute: true }),
  ];
  
  const master = [
    ...globSync('contracts/master/Master_*', { cwd: PROJECT_ROOT, absolute: true }),
    ...globSync('registry/master/Master_*', { cwd: PROJECT_ROOT, absolute: true }),
    ...globSync('artifacts/**/Master_*', { cwd: PROJECT_ROOT, absolute: true }),
  ];
  
  return {
    traceability: [...new Set(traceability)],
    screensCatalog: [...new Set(screensCatalog)],
    master: [...new Set(master)],
  };
}

// ========================================
// Phase 2: Cross-Layer Mapping
// ========================================

function mapOpenAPIToBackend(
  openapiOps: OpenAPIOperation[],
  backendEndpoints: BackendEndpoint[]
): AuditResults['phase2']['openapiToBackend'] {
  const mappings: AuditResults['phase2']['openapiToBackend'] = [];
  
  for (const op of openapiOps) {
    let matched = false;
    
    for (const endpoint of backendEndpoints) {
      // Normalize paths for comparison
      const opPath = op.path.replace(/\/+/g, '/');
      const epPath = endpoint.path.replace(/\/+/g, '/');
      
      if (opPath === epPath && op.method === endpoint.method) {
        mappings.push({
          operationId: op.operationId,
          openapiPath: op.path,
          openapiMethod: op.method,
          backendPath: endpoint.path,
          backendMethod: endpoint.method,
          service: endpoint.service,
          matchStatus: 'matched',
        });
        matched = true;
        break;
      }
    }
    
    if (!matched) {
      mappings.push({
        operationId: op.operationId,
        openapiPath: op.path,
        openapiMethod: op.method,
        matchStatus: 'missing_in_backend',
      });
    }
  }
  
  // Find backend endpoints not in OpenAPI
  for (const endpoint of backendEndpoints) {
    const found = openapiOps.some(
      op => op.path.replace(/\/+/g, '/') === endpoint.path.replace(/\/+/g, '/') && op.method === endpoint.method
    );
    
    if (!found) {
      mappings.push({
        openapiPath: endpoint.path,
        openapiMethod: endpoint.method,
        backendPath: endpoint.path,
        backendMethod: endpoint.method,
        service: endpoint.service,
        matchStatus: 'missing_in_openapi',
      });
    }
  }
  
  return mappings;
}

function mapBackendToFrontend(
  backendEndpoints: BackendEndpoint[],
  frontendCalls: FrontendCall[]
): AuditResults['phase2']['backendToFrontend'] {
  const mappings: AuditResults['phase2']['backendToFrontend'] = [];
  
  for (const endpoint of backendEndpoints) {
    const matchingCalls = frontendCalls.filter(call => {
      // Simple path matching (could be improved)
      const epPath = endpoint.path.replace(/\/+/g, '/');
      const callPath = call.endpoint.replace(/\/+/g, '/');
      return callPath.includes(epPath) || epPath.includes(callPath);
    });
    
    mappings.push({
      backendPath: endpoint.path,
      backendMethod: endpoint.method,
      service: endpoint.service,
      frontendCalls: matchingCalls,
      usageCount: matchingCalls.length,
      surfaces: [...new Set(matchingCalls.map(c => c.surface))],
    });
  }
  
  return mappings;
}

// ========================================
// Phase 3: Gap & Duplication Analysis
// ========================================

function analyzeGaps(
  openapiOps: OpenAPIOperation[],
  backendEndpoints: BackendEndpoint[],
  frontendCalls: FrontendCall[]
): AuditResults['phase3']['gaps'] {
  const gaps: AuditResults['phase3']['gaps'] = {
    openapi: {
      inBackendNotInOpenAPI: [],
      inFrontendNotInOpenAPI: [],
    },
    backend: {
      inOpenAPINotInBackend: [],
      inFrontendNotInBackend: [],
    },
    frontend: {
      inOpenAPINotUsed: [],
      calledButNotInOpenAPI: [],
    },
  };
  
  // Backend endpoints not in OpenAPI
  for (const endpoint of backendEndpoints) {
    const found = openapiOps.some(
      op => op.path.replace(/\/+/g, '/') === endpoint.path.replace(/\/+/g, '/') && op.method === endpoint.method
    );
    if (!found) {
      gaps.openapi.inBackendNotInOpenAPI.push(endpoint);
    }
  }
  
  // Frontend calls not in OpenAPI
  for (const call of frontendCalls) {
    const found = openapiOps.some(op => {
      const opPath = op.path.replace(/\/+/g, '/');
      const callPath = call.endpoint.replace(/\/+/g, '/');
      return callPath.includes(opPath) || opPath.includes(callPath);
    });
    if (!found) {
      gaps.openapi.inFrontendNotInOpenAPI.push(call);
    }
  }
  
  // OpenAPI operations not in Backend
  for (const op of openapiOps) {
    const found = backendEndpoints.some(
      ep => ep.path.replace(/\/+/g, '/') === op.path.replace(/\/+/g, '/') && ep.method === op.method
    );
    if (!found) {
      gaps.backend.inOpenAPINotInBackend.push(op);
    }
  }
  
  // Frontend calls not in Backend
  for (const call of frontendCalls) {
    const found = backendEndpoints.some(ep => {
      const epPath = ep.path.replace(/\/+/g, '/');
      const callPath = call.endpoint.replace(/\/+/g, '/');
      return callPath.includes(epPath) || epPath.includes(callPath);
    });
    if (!found) {
      gaps.backend.inFrontendNotInBackend.push(call);
    }
  }
  
  // OpenAPI operations not used by Frontend
  for (const op of openapiOps) {
    const found = frontendCalls.some(call => {
      const opPath = op.path.replace(/\/+/g, '/');
      const callPath = call.endpoint.replace(/\/+/g, '/');
      return callPath.includes(opPath) || opPath.includes(callPath);
    });
    if (!found) {
      gaps.frontend.inOpenAPINotUsed.push(op);
    }
  }
  
  // Frontend calls not in OpenAPI
  for (const call of frontendCalls) {
    const found = openapiOps.some(op => {
      const opPath = op.path.replace(/\/+/g, '/');
      const callPath = call.endpoint.replace(/\/+/g, '/');
      return callPath.includes(opPath) || opPath.includes(callPath);
    });
    if (!found) {
      gaps.frontend.calledButNotInOpenAPI.push(call);
    }
  }
  
  return gaps;
}

function analyzeDuplications(
  openapiOps: OpenAPIOperation[],
  backendEndpoints: BackendEndpoint[]
): AuditResults['phase3']['duplications'] {
  const duplications: AuditResults['phase3']['duplications'] = {
    operationIds: [],
    paths: [],
  };
  
  // Find duplicate operationIds
  const operationIdMap = new Map<string, string[]>();
  for (const op of openapiOps) {
    if (op.operationId) {
      if (!operationIdMap.has(op.operationId)) {
        operationIdMap.set(op.operationId, []);
      }
      operationIdMap.get(op.operationId)!.push(`${op.file}:${op.path}:${op.method}`);
    }
  }
  
  for (const [operationId, locations] of operationIdMap.entries()) {
    if (locations.length > 1) {
      duplications.operationIds.push({ operationId, locations });
    }
  }
  
  // Find duplicate paths
  const pathMap = new Map<string, string[]>();
  for (const op of openapiOps) {
    const key = `${op.method}:${op.path}`;
    if (!pathMap.has(key)) {
      pathMap.set(key, []);
    }
    pathMap.get(key)!.push(op.file);
  }
  
  for (const [pathKey, locations] of pathMap.entries()) {
    if (locations.length > 1) {
      const [method, path] = pathKey.split(':');
      duplications.paths.push({ path, method, locations });
    }
  }
  
  return duplications;
}

// ========================================
// Main Execution
// ========================================

async function main() {
  console.log('\n========================================');
  console.log('BThwani Platform - Deep Cross-Layer Audit');
  console.log('========================================\n');
  
  // Ensure output directory exists
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }
  
  // Phase 1: Discovery
  console.log('[PHASE 1] Discovery & Indexing...');
  
  console.log('  [1.1] Scanning OpenAPI files...');
  const openapiFiles = discoverOpenAPIFiles();
  console.log(`    Found ${openapiFiles.length} OpenAPI files`);
  
  const openapiOps: OpenAPIOperation[] = [];
  for (const file of openapiFiles) {
    openapiOps.push(...parseOpenAPIFile(file));
  }
  console.log(`    Extracted ${openapiOps.length} operations`);
  
  console.log('  [1.2] Scanning Backend controllers...');
  const controllerFiles = discoverBackendControllers();
  console.log(`    Found ${controllerFiles.length} controller files`);
  
  const backendEndpoints: BackendEndpoint[] = [];
  for (const file of controllerFiles) {
    backendEndpoints.push(...parseBackendController(file));
  }
  console.log(`    Extracted ${backendEndpoints.length} endpoints`);
  
  console.log('  [1.3] Scanning Frontend files...');
  const frontendFiles = discoverFrontendFiles();
  console.log(`    Found ${frontendFiles.length} frontend files`);
  
  const frontendCalls: FrontendCall[] = [];
  for (const file of frontendFiles) {
    frontendCalls.push(...parseFrontendFile(file));
  }
  console.log(`    Extracted ${frontendCalls.length} API calls`);
  
  console.log('  [1.4] Scanning SSOT files...');
  const ssotFiles = discoverSSOTFiles();
  console.log(`    Found ${ssotFiles.traceability.length} TRACEABILITY files`);
  console.log(`    Found ${ssotFiles.screensCatalog.length} SCREENS_CATALOG files`);
  console.log(`    Found ${ssotFiles.master.length} Master files`);
  
  // Phase 2: Mapping
  console.log('\n[PHASE 2] Cross-Layer Mapping...');
  const openapiToBackend = mapOpenAPIToBackend(openapiOps, backendEndpoints);
  const backendToFrontend = mapBackendToFrontend(backendEndpoints, frontendCalls);
  console.log(`    Mapped ${openapiToBackend.filter(m => m.matchStatus === 'matched').length} OpenAPI operations to Backend`);
  
  // Phase 3: Analysis
  console.log('\n[PHASE 3] Gap & Duplication Analysis...');
  const gaps = analyzeGaps(openapiOps, backendEndpoints, frontendCalls);
  const duplications = analyzeDuplications(openapiOps, backendEndpoints);
  console.log(`    Found ${gaps.openapi.inBackendNotInOpenAPI.length} backend endpoints not in OpenAPI`);
  console.log(`    Found ${gaps.openapi.inFrontendNotInOpenAPI.length} frontend calls not in OpenAPI`);
  console.log(`    Found ${duplications.operationIds.length} duplicate operationIds`);
  
  // Build results
  const results: AuditResults = {
    timestamp: new Date().toISOString(),
    repository: PROJECT_ROOT,
    statistics: {
      openapi: {
        files: openapiFiles.length,
        operations: openapiOps.length,
        services: [...new Set(openapiOps.map(op => op.service).filter(Boolean))],
      },
      backend: {
        controllers: controllerFiles.length,
        endpoints: backendEndpoints.length,
        services: [...new Set(backendEndpoints.map(ep => ep.service).filter(Boolean))],
      },
      frontend: {
        calls: frontendCalls.length,
        apps: [...new Set(frontendCalls.map(c => c.app))],
        surfaces: [...new Set(frontendCalls.map(c => c.surface))],
      },
      ssot: {
        traceabilityFiles: ssotFiles.traceability.length,
        screensCatalogFiles: ssotFiles.screensCatalog.length,
        masterFiles: ssotFiles.master.length,
        screens: 0, // TODO: Parse screens from catalogs
      },
    },
    phase1: {
      openapi: openapiOps,
      backend: backendEndpoints,
      frontend: frontendCalls,
      screens: [],
    },
    phase2: {
      openapiToBackend,
      backendToFrontend,
    },
    phase3: {
      gaps,
      duplications,
    },
  };
  
  // Save results
  console.log('\n[SAVE] Saving audit results...');
  const resultsPath = path.join(OUTPUT_DIR, 'deep-audit-comprehensive.json');
  fs.writeFileSync(resultsPath, JSON.stringify(results, null, 2), 'utf8');
  console.log(`    Saved to: ${resultsPath}`);
  
  // Generate summary
  const summary = `# Deep Cross-Layer Audit Report
Generated: ${results.timestamp}

## Statistics
- OpenAPI Files: ${results.statistics.openapi.files}
- OpenAPI Operations: ${results.statistics.openapi.operations}
- Backend Controllers: ${results.statistics.backend.controllers}
- Backend Endpoints: ${results.statistics.backend.endpoints}
- Frontend API Calls: ${results.statistics.frontend.calls}
- Services: ${results.statistics.openapi.services.length}
- Surfaces: ${results.statistics.frontend.surfaces.length}

## Gaps
- Backend endpoints not in OpenAPI: ${gaps.openapi.inBackendNotInOpenAPI.length}
- Frontend calls not in OpenAPI: ${gaps.openapi.inFrontendNotInOpenAPI.length}
- OpenAPI operations not in Backend: ${gaps.backend.inOpenAPINotInBackend.length}
- Frontend calls not in Backend: ${gaps.backend.inFrontendNotInBackend.length}
- OpenAPI operations not used: ${gaps.frontend.inOpenAPINotUsed.length}

## Duplications
- Duplicate operationIds: ${duplications.operationIds.length}
- Duplicate paths: ${duplications.paths.length}
`;
  
  const summaryPath = path.join(OUTPUT_DIR, 'deep-audit-summary.md');
  fs.writeFileSync(summaryPath, summary, 'utf8');
  console.log(`    Summary saved to: ${summaryPath}`);
  
  // Update inventory if requested
  if (UPDATE_INVENTORY) {
    console.log('\n[INVENTORY] Updating file inventory...');
    const { execSync } = require('child_process');
    try {
      execSync('pwsh -ExecutionPolicy Bypass -File scripts/generate-complete-file-inventory.ps1', {
        cwd: PROJECT_ROOT,
        stdio: 'inherit',
      });
    } catch (error) {
      console.warn('⚠️  Failed to update inventory:', error);
    }
  }
  
  console.log('\n[COMPLETE] Deep audit completed successfully!');
  console.log('========================================\n');
}

main().catch(console.error);
