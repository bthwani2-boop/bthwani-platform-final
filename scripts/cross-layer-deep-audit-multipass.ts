#!/usr/bin/env tsx
/**
 * Cross-Layer Deep Audit - Multi-Pass Analysis
 * 
 * Executes comprehensive multi-pass cross-layer audit according to
 * CROSS_LAYER_DEEP_AUDIT_PLAN.md (Phases 1-4)
 * 
 * Mode: ANALYZE ONLY - No code modifications
 * 
 * Usage:
 *   pnpm tsx scripts/cross-layer-deep-audit-multipass.ts
 *   pnpm tsx scripts/cross-layer-deep-audit-multipass.ts --service DSH
 *   pnpm tsx scripts/cross-layer-deep-audit-multipass.ts --surface app-user
 *   pnpm tsx scripts/cross-layer-deep-audit-multipass.ts --passes 3
 */

import * as fs from 'fs';
import * as path from 'path';
import { parse as parseYaml } from 'yaml';

// Simple CSV parser
function parseCsv(content: string, options?: { columns?: boolean; skip_empty_lines?: boolean }): any[] {
  const lines = content.split('\n').filter(line => {
    if (options?.skip_empty_lines) {
      return line.trim().length > 0;
    }
    return true;
  });
  
  if (lines.length === 0) return [];
  
  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
  const records: any[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim().replace(/^"|"$/g, ''));
    if (values.length === 0 || values.every(v => !v)) continue;
    
    if (options?.columns) {
      const record: any = {};
      headers.forEach((header, idx) => {
        record[header] = values[idx] || '';
      });
      records.push(record);
    } else {
      records.push(values);
    }
  }
  
  return records;
}

// ========================================
// Configuration
// ========================================

const PROJECT_ROOT = path.resolve(__dirname, '..');
const REPORTS_DIR = path.join(PROJECT_ROOT, 'registry', 'orchestrator', 'reports');
const PER_SERVICE_DIR = path.join(REPORTS_DIR, 'per-service');
const PER_SURFACE_DIR = path.join(REPORTS_DIR, 'per-surface');
const PER_DASHBOARD_DIR = path.join(REPORTS_DIR, 'per-dashboard');

// Ensure directories exist
[REPORTS_DIR, PER_SERVICE_DIR, PER_SURFACE_DIR, PER_DASHBOARD_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Command line arguments
const TARGET_SERVICE = process.argv.find(arg => arg.startsWith('--service='))?.split('=')[1];
const TARGET_SURFACE = process.argv.find(arg => arg.startsWith('--surface='))?.split('=')[1];
const TARGET_HUB = process.argv.find(arg => arg.startsWith('--hub='))?.split('=')[1];
const MAX_PASSES = parseInt(process.argv.find(arg => arg.startsWith('--passes='))?.split('=')[1] || '3');
const VERBOSE = process.argv.includes('--verbose');

// ========================================
// Type Definitions
// ========================================

interface OpenAPIOperation {
  operationId: string;
  path: string;
  method: string;
  service: string;
  tags: string[];
  summary?: string;
  description?: string;
  xActionId?: string;
  xEntityCode?: string;
  xSurface?: string[];
  xScreen?: string[];
  xHub?: string[];
  fileSource: string;
}

interface BackendEndpoint {
  path: string;
  method: string;
  controller: string;
  handler: string;
  service: string;
  filePath: string;
  dto?: string;
  guards?: string[];
  interceptors?: string[];
}

interface FrontendCall {
  endpoint: string;
  method: string;
  service: string;
  surface: string;
  screen?: string;
  screenId?: string;
  filePath: string;
  lineNumber: number;
  hookOrFunction?: string;
  isServerSide?: boolean;
  hub?: string;
}

interface TraceabilityEntry {
  surface: string;
  screenId: string;
  endpoints: string[];
  operationId?: string;
  fileSource: string;
}

interface ScreenCatalogEntry {
  screenId: string;
  screenName: string;
  surface: string;
  hub?: string;
  filePath?: string;
  operationId?: string;
  endpoints?: string[];
  fileSource: string;
}

interface Gap {
  type: 'missing_in_openapi' | 'missing_in_backend' | 'missing_in_frontend' | 
        'missing_in_traceability' | 'missing_in_screens_catalog';
  service?: string;
  surface?: string;
  hub?: string;
  item: string;
  details: Record<string, any>;
}

interface Duplication {
  type: 'operationId' | 'path' | 'endpoint' | 'screen_id' | 'screen_file';
  items: string[];
  locations: Array<{ service?: string; surface?: string; filePath: string }>;
  isIntentional?: boolean;
}

interface Contradiction {
  type: 'naming' | 'data' | 'method' | 'parameter' | 'response';
  item: string;
  conflicts: Array<{ source: string; value: any }>;
  service?: string;
  surface?: string;
}

interface FileClassification {
  filePath: string;
  classification: 'ACTIVE' | 'LEGACY_CANDIDATE' | 'TO_BE_REMOVED_CANDIDATE';
  reason: string;
  service?: string;
  surface?: string;
  hub?: string;
  usageCount?: number;
  lastModified?: Date;
}

// ========================================
// Phase 1: Discovery & Indexing
// ========================================

function discoverOpenAPIFiles(): string[] {
  const files: string[] = [];
  
  // Master OpenAPI
  const masterPath = path.join(PROJECT_ROOT, 'contracts', 'master', 'Master_OpenAPI.yaml');
  if (fs.existsSync(masterPath)) files.push(masterPath);
  
  // Service contracts
  const servicesDir = path.join(PROJECT_ROOT, 'contracts', 'services');
  if (fs.existsSync(servicesDir)) {
    const serviceFiles = fs.readdirSync(servicesDir)
      .filter(f => f.endsWith('.yaml') || f.endsWith('.yml'))
      .map(f => path.join(servicesDir, f));
    files.push(...serviceFiles);
  }
  
  // Search for any other OpenAPI files
  const searchPaths = [
    path.join(PROJECT_ROOT, 'services'),
    path.join(PROJECT_ROOT, 'artifacts'),
  ];
  
  for (const searchPath of searchPaths) {
    if (!fs.existsSync(searchPath)) continue;
    const walk = (dir: string) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(fullPath);
        } else if (entry.name.includes('openapi') && (entry.name.endsWith('.yaml') || entry.name.endsWith('.yml'))) {
          files.push(fullPath);
        }
      }
    };
    walk(searchPath);
  }
  
  return [...new Set(files)];
}

function extractOpenAPIOperations(filePath: string): OpenAPIOperation[] {
  const operations: OpenAPIOperation[] = [];
  
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const spec = parseYaml(content);
    
    if (!spec.paths) return operations;
    
    // Extract service name from file path - handle multiple patterns
    let service = 'UNKNOWN';
    const serviceMatch = filePath.match(/(?:services\/|contracts\/services\/)([^\/]+)\.openapi\.yaml|srv-([^\/]+)/);
    if (serviceMatch) {
      service = (serviceMatch[1] || serviceMatch[2] || 'UNKNOWN').toUpperCase().replace(/^SRV-/, '');
    } else {
      // Try filename pattern
      const fileMatch = filePath.match(/([a-z]+)\.openapi\.yaml$/i);
      if (fileMatch) {
        service = fileMatch[1].toUpperCase();
      }
    }
    
    for (const [pathStr, pathItem] of Object.entries(spec.paths as Record<string, any>)) {
      if (!pathItem || typeof pathItem !== 'object') continue;
      
      for (const [method, operation] of Object.entries(pathItem)) {
        if (!['get', 'post', 'put', 'delete', 'patch', 'options', 'head'].includes(method.toLowerCase())) continue;
        if (!operation || typeof operation !== 'object') continue;
        
        // Determine service from x-entity-code, operationId, or path
        let finalService = service;
        if (operation['x-entity-code']) {
          finalService = operation['x-entity-code'].toUpperCase();
        } else if (operation.operationId) {
          // Extract service from operationId (e.g., "dsh_orders_create" -> "DSH")
          const opIdMatch = operation.operationId.match(/^([A-Z]+)_/);
          if (opIdMatch) {
            finalService = opIdMatch[1];
          }
        } else if (pathStr) {
          // Extract service from path (e.g., "/api/dsh/orders" -> "DSH")
          const pathMatch = pathStr.match(/\/(?:api\/)?([a-z]+)/);
          if (pathMatch) {
            finalService = pathMatch[1].toUpperCase();
          }
        }
        
        const op: OpenAPIOperation = {
          operationId: operation.operationId || `${finalService}_${pathStr.replace(/\//g, '_')}_${method}`,
          path: pathStr,
          method: method.toUpperCase(),
          service: finalService,
          tags: Array.isArray(operation.tags) ? operation.tags : [],
          summary: operation.summary,
          description: operation.description,
          xActionId: operation['x-action-id'],
          xEntityCode: operation['x-entity-code'] || finalService,
          xSurface: Array.isArray(operation['x-surface']) ? operation['x-surface'] : 
                    operation['x-surface'] ? [operation['x-surface']] : undefined,
          xScreen: Array.isArray(operation['x-screen']) ? operation['x-screen'] : 
                   operation['x-screen'] ? [operation['x-screen']] : undefined,
          xHub: Array.isArray(operation['x-hub']) ? operation['x-hub'] : 
                operation['x-hub'] ? [operation['x-hub']] : undefined,
          fileSource: filePath,
        };
        
        operations.push(op);
      }
    }
  } catch (error) {
    if (VERBOSE) console.error(`Error parsing ${filePath}:`, error);
  }
  
  return operations;
}

function discoverBackendControllers(): string[] {
  const files: string[] = [];
  const servicesDir = path.join(PROJECT_ROOT, 'services');
  
  if (!fs.existsSync(servicesDir)) return files;
  
  const walk = (dir: string) => {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.name.includes('.controller.') && entry.name.endsWith('.ts')) {
        files.push(fullPath);
      }
    }
  };
  
  walk(servicesDir);
  return files;
}

function extractBackendEndpoints(filePath: string): BackendEndpoint[] {
  const endpoints: BackendEndpoint[] = [];
  
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    
    // Extract service name from path - handle multiple patterns
    let service = 'UNKNOWN';
    const serviceMatch = filePath.match(/services\/(?:srv-)?([^\/]+)/);
    if (serviceMatch) {
      service = serviceMatch[1].toUpperCase().replace(/^SRV-/, '');
    } else {
      // Try to extract from controller name or file path
      const fileMatch = filePath.match(/([a-z]+)[^\/]*\.controller\.ts$/i);
      if (fileMatch) {
        service = fileMatch[1].toUpperCase();
      }
    }
    
    // Extract controller class name
    const controllerMatch = content.match(/(?:export\s+)?class\s+(\w+Controller|\w+)\s*(?:extends|implements|{)/);
    const controller = controllerMatch ? controllerMatch[1] : 'UnknownController';
    
    // Extract controller path prefix - handle both @Controller('path') and @Controller() with no path
    const controllerPathMatch = content.match(/@Controller\(['"]([^'"]+)['"]\)/);
    const controllerPath = controllerPathMatch ? controllerPathMatch[1] : '';
    
    // Extract HTTP method decorators - improved pattern
    const httpMethods = ['Get', 'Post', 'Put', 'Delete', 'Patch', 'Options', 'Head'];
    
    // Split content by method decorators
    const lines = content.split('\n');
    let currentMethod: string | null = null;
    let currentPath: string = '';
    let currentHandler: string | null = null;
    let inMethod = false;
    let methodStartLine = -1;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // Check for HTTP method decorator
      for (const httpMethod of httpMethods) {
        const methodPattern = new RegExp(`@${httpMethod}\\s*\\(['"]?([^'"]*)['"]?\\)`);
        const methodMatch = line.match(methodPattern);
        if (methodMatch) {
          currentMethod = httpMethod.toUpperCase();
          currentPath = methodMatch[1] || '';
          inMethod = true;
          methodStartLine = i;
          continue;
        }
      }
      
      // If we're in a method and find a function declaration
      if (inMethod && currentMethod) {
        const functionMatch = line.match(/(?:async\s+)?(\w+)\s*\(/);
        if (functionMatch) {
          currentHandler = functionMatch[1];
          
          // Build full path
          const fullPath = path.join(controllerPath, currentPath).replace(/\\/g, '/').replace(/\/+/g, '/');
          
          // Extract DTO, guards from method context (look ahead a few lines)
          const methodContext = lines.slice(methodStartLine, Math.min(i + 10, lines.length)).join('\n');
          const dtoMatch = methodContext.match(/(?:@Body\(\)|@Body\(\)\s+)(\w+Dto|\w+Request|\w+Response|\w+)/);
          const dto = dtoMatch ? dtoMatch[1] : undefined;
          
          const guardsMatch = methodContext.match(/@UseGuards\(([^)]+)\)/);
          const guards = guardsMatch ? guardsMatch[1].split(',').map(g => g.trim().replace(/[\[\]]/g, '')) : undefined;
          
          endpoints.push({
            path: fullPath || '/',
            method: currentMethod,
            controller,
            handler: currentHandler,
            service,
            filePath,
            dto,
            guards,
          });
          
          // Reset for next method
          currentMethod = null;
          currentPath = '';
          currentHandler = null;
          inMethod = false;
          methodStartLine = -1;
        }
      }
    }
  } catch (error) {
    if (VERBOSE) console.error(`Error parsing ${filePath}:`, error);
  }
  
  return endpoints;
}

function discoverFrontendFiles(): string[] {
  const files: string[] = [];
  const searchDirs = [
    path.join(PROJECT_ROOT, 'apps'),
    path.join(PROJECT_ROOT, 'web'),
  ];
  
  for (const searchDir of searchDirs) {
    if (!fs.existsSync(searchDir)) continue;
    
    const walk = (dir: string) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory() && !entry.name.includes('node_modules') && !entry.name.includes('.git')) {
          walk(fullPath);
        } else if ((entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) && 
                   !entry.name.includes('.test.') && !entry.name.includes('.spec.')) {
          files.push(fullPath);
        }
      }
    };
    
    walk(searchDir);
  }
  
  return files;
}

function extractFrontendCalls(filePath: string): FrontendCall[] {
  const calls: FrontendCall[] = [];
  
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');
    
    // Determine surface
    let surface = 'UNKNOWN';
    if (filePath.includes('apps/app-user')) surface = 'app-user';
    else if (filePath.includes('apps/app-partner')) surface = 'app-partner';
    else if (filePath.includes('apps/app-field')) surface = 'app-field';
    else if (filePath.includes('apps/app-captain')) surface = 'app-captain';
    else if (filePath.includes('web/webapp')) surface = 'webapp';
    else if (filePath.includes('web/website')) surface = 'website';
    else if (filePath.includes('web/dashboards')) surface = 'dashboards';
    
    // Determine hub for dashboards
    let hub: string | undefined;
    if (surface === 'dashboards') {
      const hubMatch = filePath.match(/dashboards\/([^\/]+)/);
      hub = hubMatch ? hubMatch[1] : undefined;
    }
    
    // Determine screen from file path
    const screenMatch = filePath.match(/(?:screens|pages)\/([^\/]+)/);
    const screen = screenMatch ? screenMatch[1].replace(/\.(tsx?|jsx?)$/, '') : undefined;
    
    // Extract API calls
    const apiPatterns = [
      /(?:fetch|axios|apiClient|httpClient)\.(get|post|put|delete|patch)\s*\(\s*['"`]([^'"`]+)['"`]/gi,
      /\.(get|post|put|delete|patch)\s*\(\s*['"`]([^'"`]+)['"`]/gi,
      /fetch\s*\(\s*['"`]([^'"`]+)['"`]/gi,
    ];
    
    for (let lineNum = 0; lineNum < lines.length; lineNum++) {
      const line = lines[lineNum];
      
      for (const pattern of apiPatterns) {
        let match;
        while ((match = pattern.exec(line)) !== null) {
          const method = match[1] ? match[1].toUpperCase() : 'GET';
          const endpoint = match[2] || match[1];
          
          if (!endpoint || endpoint.startsWith('http://') || endpoint.startsWith('https://')) continue;
          
          // Extract service from endpoint
          const serviceMatch = endpoint.match(/\/(?:api\/)?([a-z]+)/);
          const service = serviceMatch ? serviceMatch[1].toUpperCase() : 'UNKNOWN';
          
          // Extract function/hook name
          const functionMatch = line.match(/(?:function|const|export\s+(?:async\s+)?function)\s+(\w+)/);
          const hookOrFunction = functionMatch ? functionMatch[1] : undefined;
          
          calls.push({
            endpoint,
            method,
            service,
            surface,
            screen,
            filePath,
            lineNumber: lineNum + 1,
            hookOrFunction,
            isServerSide: filePath.includes('/api/') || filePath.includes('route.ts'),
            hub,
          });
        }
      }
    }
  } catch (error) {
    if (VERBOSE) console.error(`Error parsing ${filePath}:`, error);
  }
  
  return calls;
}

function loadTraceabilityFiles(): TraceabilityEntry[] {
  const entries: TraceabilityEntry[] = [];
  const traceabilityDir = path.join(PROJECT_ROOT, 'TRACEABILITY');
  
  if (!fs.existsSync(traceabilityDir)) return entries;
  
  // Load apps traceability
  const appsDir = path.join(traceabilityDir, 'apps');
  if (fs.existsSync(appsDir)) {
    const files = fs.readdirSync(appsDir).filter(f => f.endsWith('.json'));
    for (const file of files) {
      const filePath = path.join(appsDir, file);
      try {
        const content = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        const surface = file.replace('-TRACEABILITY.json', '');
        
        if (Array.isArray(content)) {
          for (const item of content) {
            entries.push({
              surface,
              screenId: item.screen_id || item.screenId || '',
              endpoints: Array.isArray(item.endpoints) ? item.endpoints : 
                        item.endpoint ? [item.endpoint] : [],
              operationId: item.operationId || item.operation_id,
              fileSource: filePath,
            });
          }
        } else if (typeof content === 'object') {
          for (const [screenId, data] of Object.entries(content)) {
            const screenData = data as any;
            entries.push({
              surface,
              screenId,
              endpoints: Array.isArray(screenData.endpoints) ? screenData.endpoints : 
                        screenData.endpoint ? [screenData.endpoint] : [],
              operationId: screenData.operationId || screenData.operation_id,
              fileSource: filePath,
            });
          }
        }
      } catch (error) {
        if (VERBOSE) console.error(`Error loading ${filePath}:`, error);
      }
    }
  }
  
  // Load web traceability
  const webDir = path.join(traceabilityDir, 'web');
  if (fs.existsSync(webDir)) {
    const files = fs.readdirSync(webDir).filter(f => f.endsWith('.json'));
    for (const file of files) {
      const filePath = path.join(webDir, file);
      try {
        const content = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        const surface = file.replace('-TRACEABILITY.json', '');
        
        if (Array.isArray(content)) {
          for (const item of content) {
            entries.push({
              surface,
              screenId: item.screen_id || item.screenId || '',
              endpoints: Array.isArray(item.endpoints) ? item.endpoints : 
                        item.endpoint ? [item.endpoint] : [],
              operationId: item.operationId || item.operation_id,
              fileSource: filePath,
            });
          }
        } else if (typeof content === 'object') {
          for (const [screenId, data] of Object.entries(content)) {
            const screenData = data as any;
            entries.push({
              surface,
              screenId,
              endpoints: Array.isArray(screenData.endpoints) ? screenData.endpoints : 
                        screenData.endpoint ? [screenData.endpoint] : [],
              operationId: screenData.operationId || screenData.operation_id,
              fileSource: filePath,
            });
          }
        }
      } catch (error) {
        if (VERBOSE) console.error(`Error loading ${filePath}:`, error);
      }
    }
  }
  
  // Load master traceability
  const masterPath = path.join(PROJECT_ROOT, 'contracts', 'trace', 'Master_TRACEABILITY.csv');
  if (fs.existsSync(masterPath)) {
    try {
      const content = fs.readFileSync(masterPath, 'utf-8');
      const records = parseCsv(content, { columns: true, skip_empty_lines: true });
      for (const record of records) {
        entries.push({
          surface: record.surface_id || record.surface || '',
          screenId: record.screen_id || '',
          endpoints: record.endpoint ? [record.endpoint] : [],
          operationId: record.operation_id || record.operationId,
          fileSource: masterPath,
        });
      }
    } catch (error) {
      if (VERBOSE) console.error(`Error loading ${masterPath}:`, error);
    }
  }
  
  return entries;
}

function loadScreenCatalogFiles(): ScreenCatalogEntry[] {
  const entries: ScreenCatalogEntry[] = [];
  
  // Load app screen catalogs
  const appsDir = path.join(PROJECT_ROOT, 'apps');
  if (fs.existsSync(appsDir)) {
    const appDirs = fs.readdirSync(appsDir, { withFileTypes: true })
      .filter(e => e.isDirectory())
      .map(e => e.name);
    
    for (const appDir of appDirs) {
      const catalogPath = path.join(appsDir, appDir, 'SCREENS_CATALOG.csv');
      if (fs.existsSync(catalogPath)) {
        try {
          const content = fs.readFileSync(catalogPath, 'utf-8');
          const records = parseCsv(content, { columns: true, skip_empty_lines: true });
          for (const record of records) {
            entries.push({
              screenId: record.screen_id || '',
              screenName: record.screen_name || record.screen_title || '',
              surface: appDir,
              filePath: record.file_path || record.source_file,
              operationId: record.operation_id || record.operationId,
              endpoints: record.endpoint ? [record.endpoint] : [],
              fileSource: catalogPath,
            });
          }
        } catch (error) {
          if (VERBOSE) console.error(`Error loading ${catalogPath}:`, error);
        }
      }
    }
  }
  
  // Load dashboard screen catalogs
  const dashboardsDir = path.join(PROJECT_ROOT, 'dashboards');
  if (fs.existsSync(dashboardsDir)) {
    const hubDirs = fs.readdirSync(dashboardsDir, { withFileTypes: true })
      .filter(e => e.isDirectory())
      .map(e => e.name);
    
    for (const hubDir of hubDirs) {
      const catalogPath = path.join(dashboardsDir, hubDir, `HUB_DASH_${hubDir.toUpperCase()}_SCREENS_CATALOG.csv`);
      if (fs.existsSync(catalogPath)) {
        try {
          const content = fs.readFileSync(catalogPath, 'utf-8');
          const records = parseCsv(content, { columns: true, skip_empty_lines: true });
          for (const record of records) {
            entries.push({
              screenId: record.screen_id || '',
              screenName: record.screen_name || record.screen_title || '',
              surface: 'dashboards',
              hub: hubDir,
              filePath: record.file_path || record.source_file,
              operationId: record.operation_id || record.operationId,
              endpoints: record.endpoint ? [record.endpoint] : [],
              fileSource: catalogPath,
            });
          }
        } catch (error) {
          if (VERBOSE) console.error(`Error loading ${catalogPath}:`, error);
        }
      }
    }
  }
  
  // Load master screen catalog
  const masterPath = path.join(PROJECT_ROOT, 'contracts', 'ui', 'Master_SCREENS_CATALOG.csv');
  if (fs.existsSync(masterPath)) {
    try {
      const content = fs.readFileSync(masterPath, 'utf-8');
      const records = parseCsv(content, { columns: true, skip_empty_lines: true });
      for (const record of records) {
        entries.push({
          screenId: record.screen_id || '',
          screenName: record.screen_name || record.screen_title || '',
          surface: record.surface_id || record.surface || '',
          hub: record.hub_id || record.hub,
          filePath: record.file_path || record.source_file,
          operationId: record.operation_id || record.operationId,
          endpoints: record.endpoint ? [record.endpoint] : [],
          fileSource: masterPath,
        });
      }
    } catch (error) {
      if (VERBOSE) console.error(`Error loading ${masterPath}:`, error);
    }
  }
  
  return entries;
}

// ========================================
// Phase 2: Cross-Layer Mapping
// ========================================

function normalizePath(pathStr: string): string {
  return pathStr.replace(/\/+/g, '/').replace(/\/$/, '') || '/';
}

function mapOpenAPIToBackend(
  operations: OpenAPIOperation[],
  endpoints: BackendEndpoint[]
): Map<string, { operation: OpenAPIOperation; endpoint?: BackendEndpoint; matchStatus: string }> {
  const mapping = new Map<string, { operation: OpenAPIOperation; endpoint?: BackendEndpoint; matchStatus: string }>();
  
  for (const operation of operations) {
    const normalizedOpPath = normalizePath(operation.path);
    const matchStatus = 'matched';
    
    // Find matching backend endpoint
    const matchingEndpoint = endpoints.find(ep => {
      const normalizedEpPath = normalizePath(ep.path);
      return normalizedEpPath === normalizedOpPath && ep.method === operation.method && ep.service === operation.service;
    });
    
    mapping.set(`${operation.service}:${operation.method}:${normalizedOpPath}`, {
      operation,
      endpoint: matchingEndpoint,
      matchStatus: matchingEndpoint ? 'matched' : 'missing_in_backend',
    });
  }
  
  return mapping;
}

function mapBackendToFrontend(
  endpoints: BackendEndpoint[],
  calls: FrontendCall[]
): Map<string, { endpoint: BackendEndpoint; frontendCalls: FrontendCall[] }> {
  const mapping = new Map<string, { endpoint: BackendEndpoint; frontendCalls: FrontendCall[] }>();
  
  for (const endpoint of endpoints) {
    const normalizedPath = normalizePath(endpoint.path);
    const matchingCalls = calls.filter(call => {
      const normalizedCallPath = normalizePath(call.endpoint);
      return normalizedCallPath.includes(normalizedPath) || normalizedPath.includes(normalizedCallPath);
    });
    
    mapping.set(`${endpoint.service}:${endpoint.method}:${normalizedPath}`, {
      endpoint,
      frontendCalls: matchingCalls,
    });
  }
  
  return mapping;
}

function mapFrontendToTraceability(
  calls: FrontendCall[],
  traceability: TraceabilityEntry[]
): Map<string, { call: FrontendCall; traceability?: TraceabilityEntry }> {
  const mapping = new Map<string, { call: FrontendCall; traceability?: TraceabilityEntry }>();
  
  for (const call of calls) {
    const matchingTrace = traceability.find(t => 
      t.surface === call.surface && 
      t.endpoints.some(ep => call.endpoint.includes(ep) || ep.includes(call.endpoint))
    );
    
    mapping.set(`${call.surface}:${call.endpoint}`, {
      call,
      traceability: matchingTrace,
    });
  }
  
  return mapping;
}

// ========================================
// Phase 3: Gap & Duplication Analysis
// ========================================

function detectGaps(
  operations: OpenAPIOperation[],
  endpoints: BackendEndpoint[],
  calls: FrontendCall[],
  traceability: TraceabilityEntry[],
  screens: ScreenCatalogEntry[]
): Gap[] {
  const gaps: Gap[] = [];
  
  // Missing in OpenAPI
  for (const endpoint of endpoints) {
    const normalizedPath = normalizePath(endpoint.path);
    const existsInOpenAPI = operations.some(op => 
      normalizePath(op.path) === normalizedPath && 
      op.method === endpoint.method && 
      op.service === endpoint.service
    );
    
    if (!existsInOpenAPI) {
      gaps.push({
        type: 'missing_in_openapi',
        service: endpoint.service,
        item: `${endpoint.method} ${endpoint.path}`,
        details: { endpoint, controller: endpoint.controller, handler: endpoint.handler },
      });
    }
  }
  
  // Missing in Backend
  for (const operation of operations) {
    const normalizedPath = normalizePath(operation.path);
    const existsInBackend = endpoints.some(ep => 
      normalizePath(ep.path) === normalizedPath && 
      ep.method === operation.method && 
      ep.service === operation.service
    );
    
    if (!existsInBackend) {
      gaps.push({
        type: 'missing_in_backend',
        service: operation.service,
        item: `${operation.method} ${operation.path}`,
        details: { operation, operationId: operation.operationId },
      });
    }
  }
  
  // Missing in Frontend
  for (const operation of operations) {
    const normalizedPath = normalizePath(operation.path);
    const existsInFrontend = calls.some(call => 
      normalizePath(call.endpoint).includes(normalizedPath) || 
      normalizedPath.includes(normalizePath(call.endpoint))
    );
    
    if (!existsInFrontend && operation.xSurface && operation.xSurface.length > 0) {
      gaps.push({
        type: 'missing_in_frontend',
        service: operation.service,
        item: `${operation.method} ${operation.path}`,
        details: { operation, expectedSurfaces: operation.xSurface },
      });
    }
  }
  
  // Missing in Traceability
  for (const call of calls) {
    const existsInTraceability = traceability.some(t => 
      t.surface === call.surface && 
      t.endpoints.some(ep => call.endpoint.includes(ep) || ep.includes(call.endpoint))
    );
    
    if (!existsInTraceability) {
      gaps.push({
        type: 'missing_in_traceability',
        surface: call.surface,
        item: call.endpoint,
        details: { call, screen: call.screen },
      });
    }
  }
  
  // Missing in Screens Catalog
  for (const trace of traceability) {
    const existsInScreens = screens.some(s => s.screenId === trace.screenId && s.surface === trace.surface);
    
    if (!existsInScreens) {
      gaps.push({
        type: 'missing_in_screens_catalog',
        surface: trace.surface,
        item: trace.screenId,
        details: { trace, endpoints: trace.endpoints },
      });
    }
  }
  
  return gaps;
}

function detectDuplications(
  operations: OpenAPIOperation[],
  endpoints: BackendEndpoint[],
  screens: ScreenCatalogEntry[]
): Duplication[] {
  const duplications: Duplication[] = [];
  
  // Duplicate operationIds
  const operationIdMap = new Map<string, OpenAPIOperation[]>();
  for (const op of operations) {
    if (!operationIdMap.has(op.operationId)) {
      operationIdMap.set(op.operationId, []);
    }
    operationIdMap.get(op.operationId)!.push(op);
  }
  
  for (const [operationId, ops] of operationIdMap.entries()) {
    if (ops.length > 1) {
      duplications.push({
        type: 'operationId',
        items: [operationId],
        locations: ops.map(op => ({ service: op.service, filePath: op.fileSource })),
        isIntentional: false,
      });
    }
  }
  
  // Duplicate paths
  const pathMap = new Map<string, BackendEndpoint[]>();
  for (const ep of endpoints) {
    const key = `${ep.service}:${ep.method}:${normalizePath(ep.path)}`;
    if (!pathMap.has(key)) {
      pathMap.set(key, []);
    }
    pathMap.get(key)!.push(ep);
  }
  
  for (const [key, eps] of pathMap.entries()) {
    if (eps.length > 1) {
      duplications.push({
        type: 'path',
        items: [key],
        locations: eps.map(ep => ({ service: ep.service, filePath: ep.filePath })),
        isIntentional: false,
      });
    }
  }
  
  // Duplicate screen_ids
  const screenIdMap = new Map<string, ScreenCatalogEntry[]>();
  for (const screen of screens) {
    if (!screenIdMap.has(screen.screenId)) {
      screenIdMap.set(screen.screenId, []);
    }
    screenIdMap.get(screen.screenId)!.push(screen);
  }
  
  for (const [screenId, screenList] of screenIdMap.entries()) {
    if (screenList.length > 1) {
      duplications.push({
        type: 'screen_id',
        items: [screenId],
        locations: screenList.map(s => ({ surface: s.surface, filePath: s.fileSource })),
        isIntentional: false,
      });
    }
  }
  
  return duplications;
}

function detectContradictions(
  operations: OpenAPIOperation[],
  endpoints: BackendEndpoint[]
): Contradiction[] {
  const contradictions: Contradiction[] = [];
  
  // Naming contradictions
  const pathMethodMap = new Map<string, OpenAPIOperation[]>();
  for (const op of operations) {
    const key = `${normalizePath(op.path)}:${op.method}`;
    if (!pathMethodMap.has(key)) {
      pathMethodMap.set(key, []);
    }
    pathMethodMap.get(key)!.push(op);
  }
  
  for (const [key, ops] of pathMethodMap.entries()) {
    if (ops.length > 1) {
      const operationIds = [...new Set(ops.map(op => op.operationId))];
      if (operationIds.length > 1) {
        contradictions.push({
          type: 'naming',
          item: key,
          conflicts: ops.map(op => ({ source: op.fileSource, value: op.operationId })),
          service: ops[0].service,
        });
      }
    }
  }
  
  // Method contradictions
  const pathMap = new Map<string, Set<string>>();
  for (const op of operations) {
    const normalizedPath = normalizePath(op.path);
    if (!pathMap.has(normalizedPath)) {
      pathMap.set(normalizedPath, new Set());
    }
    pathMap.get(normalizedPath)!.add(op.method);
  }
  
  // Data contradictions (simplified - would need deeper analysis)
  
  return contradictions;
}

// ========================================
// Phase 4: File Classification
// ========================================

function classifyFiles(
  operations: OpenAPIOperation[],
  endpoints: BackendEndpoint[],
  calls: FrontendCall[],
  traceability: TraceabilityEntry[],
  screens: ScreenCatalogEntry[]
): FileClassification[] {
  const classifications: FileClassification[] = [];
  const fileUsageMap = new Map<string, number>();
  
  // Count usage
  for (const op of operations) {
    fileUsageMap.set(op.fileSource, (fileUsageMap.get(op.fileSource) || 0) + 1);
  }
  for (const ep of endpoints) {
    fileUsageMap.set(ep.filePath, (fileUsageMap.get(ep.filePath) || 0) + 1);
  }
  for (const call of calls) {
    fileUsageMap.set(call.filePath, (fileUsageMap.get(call.filePath) || 0) + 1);
  }
  for (const trace of traceability) {
    fileUsageMap.set(trace.fileSource, (fileUsageMap.get(trace.fileSource) || 0) + 1);
  }
  for (const screen of screens) {
    fileUsageMap.set(screen.fileSource, (fileUsageMap.get(screen.fileSource) || 0) + 1);
  }
  
  // Classify all discovered files
  const allFiles = new Set<string>();
  operations.forEach(op => allFiles.add(op.fileSource));
  endpoints.forEach(ep => allFiles.add(ep.filePath));
  calls.forEach(call => allFiles.add(call.filePath));
  traceability.forEach(t => allFiles.add(t.fileSource));
  screens.forEach(s => allFiles.add(s.fileSource));
  
  for (const filePath of allFiles) {
    const usageCount = fileUsageMap.get(filePath) || 0;
    const stats = fs.statSync(filePath);
    
    let classification: 'ACTIVE' | 'LEGACY_CANDIDATE' | 'TO_BE_REMOVED_CANDIDATE';
    let reason: string;
    
    if (usageCount > 0) {
      classification = 'ACTIVE';
      reason = `Used in ${usageCount} operations/endpoints/calls`;
    } else if (filePath.includes('artifacts') || filePath.includes('backup')) {
      classification = 'LEGACY_CANDIDATE';
      reason = 'Located in artifacts/backup directory';
    } else {
      classification = 'TO_BE_REMOVED_CANDIDATE';
      reason = 'No usage detected';
    }
    
    // Extract service/surface from path
    const serviceMatch = filePath.match(/srv-([^\/]+)|services\/([^\/]+)/);
    const service = serviceMatch ? (serviceMatch[1] || serviceMatch[2]).toUpperCase() : undefined;
    
    const surfaceMatch = filePath.match(/(?:apps|web)\/([^\/]+)/);
    const surface = surfaceMatch ? surfaceMatch[1] : undefined;
    
    const hubMatch = filePath.match(/dashboards\/([^\/]+)/);
    const hub = hubMatch ? hubMatch[1] : undefined;
    
    classifications.push({
      filePath,
      classification,
      reason,
      service,
      surface,
      hub,
      usageCount,
      lastModified: stats.mtime,
    });
  }
  
  return classifications;
}

// ========================================
// Main Execution
// ========================================

function executeAuditPass(passNumber: number): {
  operations: OpenAPIOperation[];
  endpoints: BackendEndpoint[];
  calls: FrontendCall[];
  traceability: TraceabilityEntry[];
  screens: ScreenCatalogEntry[];
  gaps: Gap[];
  duplications: Duplication[];
  contradictions: Contradiction[];
  classifications: FileClassification[];
} {
  console.log(`\n${'='.repeat(80)}`);
  console.log(`Pass ${passNumber} - Cross-Layer Deep Audit`);
  console.log('='.repeat(80));
  
  // Phase 1: Discovery
  console.log('\n📂 Phase 1: Discovery & Indexing...');
  
  console.log('  Discovering OpenAPI files...');
  const openAPIFiles = discoverOpenAPIFiles();
  console.log(`  Found ${openAPIFiles.length} OpenAPI files`);
  
  console.log('  Extracting OpenAPI operations...');
  const operations: OpenAPIOperation[] = [];
  for (const file of openAPIFiles) {
    const ops = extractOpenAPIOperations(file);
    operations.push(...ops);
  }
  console.log(`  Extracted ${operations.length} operations`);
  
  console.log('  Discovering backend controllers...');
  const controllerFiles = discoverBackendControllers();
  console.log(`  Found ${controllerFiles.length} controller files`);
  
  console.log('  Extracting backend endpoints...');
  const endpoints: BackendEndpoint[] = [];
  for (const file of controllerFiles) {
    const eps = extractBackendEndpoints(file);
    endpoints.push(...eps);
  }
  console.log(`  Extracted ${endpoints.length} endpoints`);
  
  console.log('  Discovering frontend files...');
  const frontendFiles = discoverFrontendFiles();
  console.log(`  Found ${frontendFiles.length} frontend files`);
  
  console.log('  Extracting frontend API calls...');
  const calls: FrontendCall[] = [];
  for (const file of frontendFiles) {
    const fileCalls = extractFrontendCalls(file);
    calls.push(...fileCalls);
  }
  console.log(`  Extracted ${calls.length} frontend calls`);
  
  console.log('  Loading TRACEABILITY files...');
  const traceability = loadTraceabilityFiles();
  console.log(`  Loaded ${traceability.length} traceability entries`);
  
  console.log('  Loading SCREENS_CATALOG files...');
  const screens = loadScreenCatalogFiles();
  console.log(`  Loaded ${screens.length} screen catalog entries`);
  
  // Phase 2: Mapping
  console.log('\n🔗 Phase 2: Cross-Layer Mapping...');
  const openAPIToBackend = mapOpenAPIToBackend(operations, endpoints);
  const backendToFrontend = mapBackendToFrontend(endpoints, calls);
  const frontendToTraceability = mapFrontendToTraceability(calls, traceability);
  console.log(`  Mapped ${openAPIToBackend.size} OpenAPI→Backend`);
  console.log(`  Mapped ${backendToFrontend.size} Backend→Frontend`);
  console.log(`  Mapped ${frontendToTraceability.size} Frontend→Traceability`);
  
  // Phase 3: Gap Analysis
  console.log('\n🔍 Phase 3: Gap & Duplication Analysis...');
  const gaps = detectGaps(operations, endpoints, calls, traceability, screens);
  const duplications = detectDuplications(operations, endpoints, screens);
  const contradictions = detectContradictions(operations, endpoints);
  console.log(`  Found ${gaps.length} gaps`);
  console.log(`  Found ${duplications.length} duplications`);
  console.log(`  Found ${contradictions.length} contradictions`);
  
  // Phase 4: Classification
  console.log('\n📋 Phase 4: File Classification...');
  const classifications = classifyFiles(operations, endpoints, calls, traceability, screens);
  const activeCount = classifications.filter(c => c.classification === 'ACTIVE').length;
  const legacyCount = classifications.filter(c => c.classification === 'LEGACY_CANDIDATE').length;
  const toRemoveCount = classifications.filter(c => c.classification === 'TO_BE_REMOVED_CANDIDATE').length;
  console.log(`  Classified ${classifications.length} files:`);
  console.log(`    ACTIVE: ${activeCount}`);
  console.log(`    LEGACY_CANDIDATE: ${legacyCount}`);
  console.log(`    TO_BE_REMOVED_CANDIDATE: ${toRemoveCount}`);
  
  return {
    operations,
    endpoints,
    calls,
    traceability,
    screens,
    gaps,
    duplications,
    contradictions,
    classifications,
  };
}

function generateReports(
  passNumber: number,
  results: ReturnType<typeof executeAuditPass>,
  services: string[],
  surfaces: string[],
  hubs: string[]
): void {
  console.log('\n📊 Generating reports...');
  
  // Overall summary
  const summary = {
    pass: passNumber,
    timestamp: new Date().toISOString(),
    statistics: {
      operations: results.operations.length,
      endpoints: results.endpoints.length,
      frontendCalls: results.calls.length,
      traceabilityEntries: results.traceability.length,
      screenCatalogEntries: results.screens.length,
      gaps: results.gaps.length,
      duplications: results.duplications.length,
      contradictions: results.contradictions.length,
      files: {
        total: results.classifications.length,
        active: results.classifications.filter(c => c.classification === 'ACTIVE').length,
        legacy: results.classifications.filter(c => c.classification === 'LEGACY_CANDIDATE').length,
        toRemove: results.classifications.filter(c => c.classification === 'TO_BE_REMOVED_CANDIDATE').length,
      },
    },
    gapsByType: {
      missing_in_openapi: results.gaps.filter(g => g.type === 'missing_in_openapi').length,
      missing_in_backend: results.gaps.filter(g => g.type === 'missing_in_backend').length,
      missing_in_frontend: results.gaps.filter(g => g.type === 'missing_in_frontend').length,
      missing_in_traceability: results.gaps.filter(g => g.type === 'missing_in_traceability').length,
      missing_in_screens_catalog: results.gaps.filter(g => g.type === 'missing_in_screens_catalog').length,
    },
  };
  
  fs.writeFileSync(
    path.join(REPORTS_DIR, `audit-pass-${passNumber}-summary.json`),
    JSON.stringify(summary, null, 2)
  );
  
  // Per-service reports
  for (const service of services) {
    const serviceOps = results.operations.filter(op => op.service === service);
    const serviceEndpoints = results.endpoints.filter(ep => ep.service === service);
    const serviceCalls = results.calls.filter(c => c.service === service);
    const serviceGaps = results.gaps.filter(g => g.service === service);
    const serviceDuplications = results.duplications.filter(d => 
      d.locations.some(l => l.service === service)
    );
    const serviceContradictions = results.contradictions.filter(c => c.service === service);
    
    const serviceReport = {
      service,
      pass: passNumber,
      timestamp: new Date().toISOString(),
      statistics: {
        operations: serviceOps.length,
        endpoints: serviceEndpoints.length,
        frontendCalls: serviceCalls.length,
        gaps: serviceGaps.length,
        duplications: serviceDuplications.length,
        contradictions: serviceContradictions.length,
      },
      operations: serviceOps,
      endpoints: serviceEndpoints,
      frontendCalls: serviceCalls,
      gaps: serviceGaps,
      duplications: serviceDuplications,
      contradictions: serviceContradictions,
    };
    
    const serviceDir = path.join(PER_SERVICE_DIR, service);
    if (!fs.existsSync(serviceDir)) {
      fs.mkdirSync(serviceDir, { recursive: true });
    }
    
    fs.writeFileSync(
      path.join(serviceDir, `audit-pass-${passNumber}.json`),
      JSON.stringify(serviceReport, null, 2)
    );
  }
  
  // Per-surface reports
  for (const surface of surfaces) {
    const surfaceCalls = results.calls.filter(c => c.surface === surface);
    const surfaceTraceability = results.traceability.filter(t => t.surface === surface);
    const surfaceScreens = results.screens.filter(s => s.surface === surface);
    const surfaceGaps = results.gaps.filter(g => g.surface === surface);
    
    const surfaceReport = {
      surface,
      pass: passNumber,
      timestamp: new Date().toISOString(),
      statistics: {
        frontendCalls: surfaceCalls.length,
        traceabilityEntries: surfaceTraceability.length,
        screenCatalogEntries: surfaceScreens.length,
        gaps: surfaceGaps.length,
      },
      frontendCalls: surfaceCalls,
      traceability: surfaceTraceability,
      screens: surfaceScreens,
      gaps: surfaceGaps,
    };
    
    const surfaceDir = path.join(PER_SURFACE_DIR, surface);
    if (!fs.existsSync(surfaceDir)) {
      fs.mkdirSync(surfaceDir, { recursive: true });
    }
    
    fs.writeFileSync(
      path.join(surfaceDir, `audit-pass-${passNumber}.json`),
      JSON.stringify(surfaceReport, null, 2)
    );
  }
  
  // Per-dashboard hub reports
  for (const hub of hubs) {
    const hubScreens = results.screens.filter(s => s.hub === hub);
    const hubCalls = results.calls.filter(c => c.hub === hub);
    const hubGaps = results.gaps.filter(g => g.hub === hub);
    
    const hubReport = {
      hub,
      pass: passNumber,
      timestamp: new Date().toISOString(),
      statistics: {
        screens: hubScreens.length,
        frontendCalls: hubCalls.length,
        gaps: hubGaps.length,
      },
      screens: hubScreens,
      frontendCalls: hubCalls,
      gaps: hubGaps,
    };
    
    const hubDir = path.join(PER_DASHBOARD_DIR, hub);
    if (!fs.existsSync(hubDir)) {
      fs.mkdirSync(hubDir, { recursive: true });
    }
    
    fs.writeFileSync(
      path.join(hubDir, `audit-pass-${passNumber}.json`),
      JSON.stringify(hubReport, null, 2)
    );
  }
  
  // Full results
  fs.writeFileSync(
    path.join(REPORTS_DIR, `audit-pass-${passNumber}-full.json`),
    JSON.stringify(results, null, 2)
  );
  
  console.log(`  Reports generated in ${REPORTS_DIR}`);
}

function main() {
  console.log('🔍 Cross-Layer Deep Audit - Multi-Pass Analysis');
  console.log('Mode: ANALYZE ONLY (No code modifications)');
  console.log(`Max passes: ${MAX_PASSES}`);
  
  // Extract all services, surfaces, and hubs from first pass
  let allServices = new Set<string>();
  let allSurfaces = new Set<string>();
  let allHubs = new Set<string>();
  
  let previousResults: ReturnType<typeof executeAuditPass> | null = null;
  let passNumber = 1;
  
  while (passNumber <= MAX_PASSES) {
    const results = executeAuditPass(passNumber);
    
    // Collect services, surfaces, hubs
    results.operations.forEach(op => allServices.add(op.service));
    results.endpoints.forEach(ep => allServices.add(ep.service));
    results.calls.forEach(c => {
      allSurfaces.add(c.surface);
      if (c.hub) allHubs.add(c.hub);
    });
    results.screens.forEach(s => {
      allSurfaces.add(s.surface);
      if (s.hub) allHubs.add(s.hub);
    });
    
    // Generate reports
    generateReports(
      passNumber,
      results,
      Array.from(allServices),
      Array.from(allSurfaces),
      Array.from(allHubs)
    );
    
    // Check for stability (simplified - compare gap counts)
    if (previousResults) {
      const gapDiff = Math.abs(results.gaps.length - previousResults.gaps.length);
      const dupDiff = Math.abs(results.duplications.length - previousResults.duplications.length);
      
      if (gapDiff === 0 && dupDiff === 0 && passNumber > 1) {
        console.log(`\n✅ Results stabilized at pass ${passNumber}`);
        break;
      }
    }
    
    previousResults = results;
    passNumber++;
  }
  
  console.log('\n✅ Audit complete!');
  console.log(`Total passes: ${passNumber - 1}`);
  console.log(`Services analyzed: ${allServices.size}`);
  console.log(`Surfaces analyzed: ${allSurfaces.size}`);
  console.log(`Dashboard hubs analyzed: ${allHubs.size}`);
  console.log(`\nReports location: ${REPORTS_DIR}`);
}

if (require.main === module) {
  try {
    main();
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

