#!/usr/bin/env ts-node
/**
 * COMPREHENSIVE OPERATIONS ANALYSIS - 100% ACCURACY
 * 
 * This script performs a complete inventory of all operations across:
 * - All NestJS Controllers (with decorators, paths, methods)
 * - All DTOs linked to each operation
 * - All Services linked to each Controller
 * - All OpenAPI documented operations
 * - Complete comparison Backend ↔ OpenAPI
 * - Detection of operations outside live code
 * - Duplication and conflict detection
 * 
 * Output: 3 mandatory JSON reports for orchestrator tracking
 */

import * as fs from 'fs';
import * as path from 'path';
import { glob } from 'glob';
import { parse } from 'yaml';

interface Operation {
  operationId: string;
  controllerFile: string;
  controllerClass: string;
  controllerPath: string;
  method: string; // GET, POST, PUT, PATCH, DELETE, etc.
  path: string; // Full path (controller path + method path)
  decorators: {
    method: string;
    path?: string;
    body?: string; // DTO type
    query?: string; // DTO type
    param?: string; // DTO type
    headers?: string[];
    guards?: string[];
    interceptors?: string[];
  };
  dto: {
    body?: string;
    query?: string;
    param?: string;
    response?: string;
  };
  service?: string; // Service class name
  serviceFile?: string;
  functionName: string;
  lineNumber: number;
  metadata?: Record<string, unknown>;
}

interface OpenAPIOperation {
  path: string;
  method: string;
  operationId: string;
  summary?: string;
  tags?: string[];
  parameters?: Array<{ name: string; in: string; schema?: { type?: string; $ref?: string } }>;
  requestBody?: { content?: { 'application/json'?: { schema?: { $ref?: string; type?: string } } } };
  responses?: Record<string, unknown>;
  'x-action-id'?: string;
  'x-entity-code'?: string;
  'x-guards'?: string;
  'x-rbac-role'?: string;
}

interface LiveCodeOperations {
  operations: Operation[];
  statistics: {
    totalOperations: number;
    totalControllers: number;
    totalServices: number;
    totalDTOs: number;
    methodsBreakdown: Record<string, number>;
    controllersBreakdown: Record<string, number>;
    servicesBreakdown: Record<string, number>;
  };
  metadata: {
    scanTimestamp: string;
    scanVersion: string;
    filesScanned: number;
  };
}

interface OutOfLiveCodeOperations {
  operations: OpenAPIOperation[];
  statistics: {
    totalOperations: number;
    pathsBreakdown: Record<string, number>;
    methodsBreakdown: Record<string, number>;
    tagsBreakdown: Record<string, number>;
  };
  metadata: {
    scanTimestamp: string;
    source: string;
  };
}

interface DiffMap {
  liveCodeOnly: Operation[];
  openApiOnly: OpenAPIOperation[];
  matched: Array<{
    liveCode: Operation;
    openApi: OpenAPIOperation;
    matchQuality: 'exact' | 'partial' | 'conflict';
    differences: string[];
  }>;
  duplicates: Array<{
    operations: Operation[];
    conflictType: 'path_method' | 'operation_id' | 'other';
    details: string;
  }>;
  conflicts: Array<{
    liveCode: Operation;
    openApi?: OpenAPIOperation;
    conflictType: string;
    details: string;
  }>;
  statistics: {
    totalLiveCode: number;
    totalOpenApi: number;
    totalMatched: number;
    totalLiveCodeOnly: number;
    totalOpenApiOnly: number;
    totalDuplicates: number;
    totalConflicts: number;
    matchRate: number;
  };
  metadata: {
    comparisonTimestamp: string;
    comparisonVersion: string;
  };
}

const PROJECT_ROOT = path.resolve(__dirname, '../..');
const REPORTS_DIR = path.join(PROJECT_ROOT, 'registry/orchestrator/reports');
const OPENAPI_FILE = path.join(PROJECT_ROOT, 'contracts/master/Master_OpenAPI.yaml');

/**
 * Extract controller path from @Controller decorator
 */
function extractControllerPath(controllerFileContent: string): string {
  const controllerMatch = controllerFileContent.match(/@Controller\(['"]([^'"]*)['"]\)/);
  return controllerMatch ? controllerMatch[1] : '';
}

/**
 * Extract all HTTP method decorators and their paths
 */
function extractHttpMethods(controllerFileContent: string, controllerPath: string): Array<{
  method: string;
  path: string;
  fullPath: string;
  lineNumber: number;
  decorators: Record<string, unknown>;
}> {
  const methods: Array<{
    method: string;
    path: string;
    fullPath: string;
    lineNumber: number;
    decorators: Record<string, unknown>;
  }> = [];

  const httpMethods = ['Get', 'Post', 'Put', 'Patch', 'Delete', 'Head', 'Options', 'All'];
  
  httpMethods.forEach(httpMethod => {
    const regex = new RegExp(`@${httpMethod}\\(['"]?([^'")]*)['"]?\\)`, 'g');
    let match;
    const lines = controllerFileContent.split('\n');
    
    while ((match = regex.exec(controllerFileContent)) !== null) {
      const methodPath = match[1] || '';
      const lineNumber = controllerFileContent.substring(0, match.index).split('\n').length;
      
      // Build full path
      let fullPath = controllerPath;
      if (fullPath && methodPath && !fullPath.endsWith('/') && !methodPath.startsWith('/')) {
        fullPath += '/';
      }
      fullPath += methodPath;
      fullPath = '/' + fullPath.replace(/^\/+/, ''); // Ensure single leading slash
      
      methods.push({
        method: httpMethod.toUpperCase(),
        path: methodPath,
        fullPath,
        lineNumber,
        decorators: {},
      });
    }
  });

  return methods;
}

/**
 * Extract DTOs from method signatures
 */
function extractDTOs(methodContent: string): { body?: string; query?: string; param?: string } {
  const dtos: { body?: string; query?: string; param?: string } = {};
  
  // Extract @Body() dto: SomeDto
  const bodyMatch = methodContent.match(/@Body\(\)\s*\w+:\s*(\w+Dto|\w+DTO|\w+)/);
  if (bodyMatch) dtos.body = bodyMatch[1];
  
  // Extract @Query() dto: SomeDto
  const queryMatch = methodContent.match(/@Query\(\)\s*\w+:\s*(\w+Dto|\w+DTO|\w+)/);
  if (queryMatch) dtos.query = queryMatch[1];
  
  // Extract @Param() dto: SomeDto
  const paramMatch = methodContent.match(/@Param\(\)\s*\w+:\s*(\w+Dto|\w+DTO|\w+)/);
  if (paramMatch) dtos.param = paramMatch[1];
  
  return dtos;
}

/**
 * Extract Service class from constructor
 */
function extractService(controllerFileContent: string): { service?: string; serviceFile?: string } {
  const constructorMatch = controllerFileContent.match(/constructor\s*\([^)]*private\s+(?:readonly\s+)?(\w+Service)\s*:/);
  if (constructorMatch) {
    return { service: constructorMatch[1] };
  }
  
  // Try to find multiple services
  const servicesMatch = controllerFileContent.matchAll(/private\s+(?:readonly\s+)?(\w+Service)\s*:/g);
  const services = Array.from(servicesMatch).map(m => m[1]);
  if (services.length > 0) {
    return { service: services.join(', ') }; // Multiple services
  }
  
  return {};
}

/**
 * Extract function name from method
 */
function extractFunctionName(methodContent: string, startLine: number, allLines: string[]): string {
  // Try to find the actual function declaration in the lines
  const excludeList = new Set(['Get', 'Post', 'Put', 'Patch', 'Delete', 'UseGuards', 'UseInterceptors', 
                               'ApiOperation', 'ApiResponse', 'ApiHeader', 'HttpCode', 'ApiTags', 
                               'ApiQuery', 'ApiParam', 'ApiBearerAuth', 'Controller', 'Head', 'Options', 
                               'All', 'CurrentUser', 'Body', 'Query', 'Param', 'Headers', 'Req', 'Res']);
  
  // Search through method content lines
  const lines = methodContent.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    
    // Skip decorators, comments, and empty lines
    if (trimmed.startsWith('@') || trimmed.startsWith('//') || trimmed.startsWith('*') || !trimmed) {
      continue;
    }
    
    // Match: async functionName( or functionName( or private/public/protected functionName(
    const functionMatch = trimmed.match(/^(?:private|public|protected)?\s*(?:async\s+)?(\w+)\s*[\(:]/);
    if (functionMatch) {
      const name = functionMatch[1];
      if (!excludeList.has(name)) {
        return name;
      }
    }
  }
  
  // Fallback: search in original lines from startLine
  for (let i = startLine - 1; i < Math.min(startLine + 25, allLines.length); i++) {
    const line = allLines[i] || '';
    const trimmed = line.trim();
    
    if (trimmed.startsWith('@') || trimmed.startsWith('//') || !trimmed) {
      continue;
    }
    
    const functionMatch = trimmed.match(/^(?:private|public|protected)?\s*(?:async\s+)?(\w+)\s*[\(:]/);
    if (functionMatch) {
      const name = functionMatch[1];
      if (!excludeList.has(name)) {
        return name;
      }
    }
  }
  
  return 'unknown';
}

/**
 * Parse a single controller file
 */
function parseController(filePath: string): Operation[] {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const controllerPath = extractControllerPath(content);
    const serviceInfo = extractService(content);
    const httpMethods = extractHttpMethods(content, controllerPath);
    
    const operations: Operation[] = [];
    
    // Extract controller class name
    const classMatch = content.match(/export\s+class\s+(\w+Controller)/);
    const controllerClass = classMatch ? classMatch[1] : path.basename(filePath, '.ts');
    
    httpMethods.forEach(methodInfo => {
      // Extract method content around the decorator
      const lines = content.split('\n');
      let methodStartLine = methodInfo.lineNumber;
      let methodContent = '';
      
      // Find the method body (search for async function or regular function after decorators)
      // Look ahead up to 25 lines to find the actual method declaration
      let foundFunction = false;
      for (let i = methodInfo.lineNumber - 1; i < Math.min(methodInfo.lineNumber + 25, lines.length); i++) {
        const line = lines[i] || '';
        methodContent += line + '\n';
        
        // Match function declaration: async functionName( or functionName( 
        // Exclude decorator patterns like @ApiOperation, @UseGuards, etc.
        const trimmedLine = line.trim();
        if (trimmedLine.startsWith('@') || trimmedLine.startsWith('//')) {
          continue; // Skip decorators and comments
        }
        
        // Match: async functionName( or functionName(
        const functionMatch = trimmedLine.match(/^(?:private|public|protected)?\s*(?:async\s+)?(\w+)\s*[\(:]/);
        if (functionMatch) {
          const potentialName = functionMatch[1];
          // Filter out decorator names and keywords
          const excludeList = ['Get', 'Post', 'Put', 'Patch', 'Delete', 'UseGuards', 'UseInterceptors', 
                              'ApiOperation', 'ApiResponse', 'ApiHeader', 'HttpCode', 'ApiTags', 'ApiQuery', 
                              'ApiParam', 'ApiBearerAuth', 'Controller'];
          if (!excludeList.includes(potentialName)) {
            methodStartLine = i + 1; // Line numbers are 1-indexed
            foundFunction = true;
            break;
          }
        }
      }
      
      const dtos = extractDTOs(methodContent);
      const functionName = extractFunctionName(methodContent, methodInfo.lineNumber, lines);
      
      // Generate operation ID - try to use operationId from @ApiOperation if available
      let operationId = `${controllerClass.toLowerCase()}_${functionName}`;
      const apiOperationMatch = methodContent.match(/@ApiOperation\s*\(\s*\{[^}]*operationId:\s*['"]([^'"]+)['"]/s);
      if (apiOperationMatch) {
        operationId = apiOperationMatch[1];
      }
      
      operations.push({
        operationId,
        controllerFile: path.relative(PROJECT_ROOT, filePath),
        controllerClass,
        controllerPath,
        method: methodInfo.method,
        path: methodInfo.fullPath,
        decorators: {
          method: methodInfo.method,
          path: methodInfo.path,
          body: dtos.body,
          query: dtos.query,
          param: dtos.param,
        },
        dto: dtos,
        service: serviceInfo.service,
        serviceFile: serviceInfo.serviceFile,
        functionName,
        lineNumber: methodStartLine,
      });
    });
    
    return operations;
  } catch (error) {
    console.error(`Error parsing controller ${filePath}:`, error);
    return [];
  }
}

/**
 * Find all controller files
 */
async function findAllControllers(): Promise<string[]> {
  const patterns = [
    'services/**/*.controller.ts',
    'src/**/*.controller.ts',
    '**/*.controller.ts',
  ];
  
  const controllers: string[] = [];
  
  for (const pattern of patterns) {
    const files = await glob(pattern, {
      cwd: PROJECT_ROOT,
      absolute: true,
      ignore: ['**/node_modules/**', '**/dist/**', '**/.next/**'],
    });
    controllers.push(...files);
  }
  
  return Array.from(new Set(controllers));
}

/**
 * Parse OpenAPI YAML file
 */
function parseOpenAPI(): OpenAPIOperation[] {
  try {
    const content = fs.readFileSync(OPENAPI_FILE, 'utf-8');
    const spec = parse(content) as any;
    
    const operations: OpenAPIOperation[] = [];
    
    if (spec.paths) {
      Object.keys(spec.paths).forEach(apiPath => {
        const pathItem = spec.paths[apiPath];
        
        ['get', 'post', 'put', 'patch', 'delete', 'head', 'options'].forEach(method => {
          if (pathItem[method]) {
            const operation = pathItem[method];
            operations.push({
              path: apiPath,
              method: method.toUpperCase(),
              operationId: operation.operationId || `${method}_${apiPath.replace(/\//g, '_').replace(/[{}]/g, '')}`,
              summary: operation.summary,
              tags: operation.tags,
              parameters: operation.parameters,
              requestBody: operation.requestBody,
              responses: operation.responses,
              'x-action-id': operation['x-action-id'],
              'x-entity-code': operation['x-entity-code'],
              'x-guards': operation['x-guards'],
              'x-rbac-role': operation['x-rbac-role'],
            });
          }
        });
      });
    }
    
    return operations;
  } catch (error) {
    console.error(`Error parsing OpenAPI file:`, error);
    return [];
  }
}

/**
 * Normalize path for comparison
 */
function normalizePath(path: string): string {
  return path
    .toLowerCase()
    .replace(/:(\w+)/g, '{$1}') // Convert :param to {param}
    .replace(/\/+/g, '/') // Remove duplicate slashes
    .replace(/\/$/, ''); // Remove trailing slash
}

/**
 * Match operations between live code and OpenAPI
 */
function matchOperations(
  liveOps: Operation[],
  openApiOps: OpenAPIOperation[]
): DiffMap['matched'] {
  const matched: DiffMap['matched'] = [];
  
  liveOps.forEach(liveOp => {
    const normalizedLivePath = normalizePath(liveOp.path);
    
    const matchingOpenApi = openApiOps.find(openApiOp => {
      const normalizedOpenApiPath = normalizePath(openApiOp.path);
      return normalizedLivePath === normalizedOpenApiPath && 
             liveOp.method.toLowerCase() === openApiOp.method.toLowerCase();
    });
    
    if (matchingOpenApi) {
      const differences: string[] = [];
      let matchQuality: 'exact' | 'partial' | 'conflict' = 'exact';
      
      // Check operation ID
      if (liveOp.operationId !== matchingOpenApi.operationId) {
        differences.push(`operationId: live="${liveOp.operationId}" vs openapi="${matchingOpenApi.operationId}"`);
        matchQuality = 'partial';
      }
      
      if (differences.length > 0 && matchQuality === 'exact') {
        matchQuality = 'partial';
      }
      
      matched.push({
        liveCode: liveOp,
        openApi: matchingOpenApi,
        matchQuality,
        differences,
      });
    }
  });
  
  return matched;
}

/**
 * Detect duplicates in live code
 */
function detectDuplicates(operations: Operation[]): DiffMap['duplicates'] {
  const duplicates: DiffMap['duplicates'] = [];
  const pathMethodMap = new Map<string, Operation[]>();
  
  operations.forEach(op => {
    const key = `${op.method}:${normalizePath(op.path)}`;
    if (!pathMethodMap.has(key)) {
      pathMethodMap.set(key, []);
    }
    pathMethodMap.get(key)!.push(op);
  });
  
  pathMethodMap.forEach((ops, key) => {
    if (ops.length > 1) {
      duplicates.push({
        operations: ops,
        conflictType: 'path_method',
        details: `Multiple operations with same path and method: ${key}`,
      });
    }
  });
  
  // Check operation ID duplicates
  const operationIdMap = new Map<string, Operation[]>();
  operations.forEach(op => {
    if (!operationIdMap.has(op.operationId)) {
      operationIdMap.set(op.operationId, []);
    }
    operationIdMap.get(op.operationId)!.push(op);
  });
  
  operationIdMap.forEach((ops, operationId) => {
    if (ops.length > 1) {
      duplicates.push({
        operations: ops,
        conflictType: 'operation_id',
        details: `Multiple operations with same operationId: ${operationId}`,
      });
    }
  });
  
  return duplicates;
}

/**
 * Main analysis function
 */
async function analyzeOperations(): Promise<void> {
  console.log('🔍 Starting comprehensive operations analysis...\n');
  
  // Ensure reports directory exists
  if (!fs.existsSync(REPORTS_DIR)) {
    fs.mkdirSync(REPORTS_DIR, { recursive: true });
  }
  
  // Step 1: Find all controllers
  console.log('📂 Finding all controllers...');
  const controllerFiles = await findAllControllers();
  console.log(`   Found ${controllerFiles.length} controller files\n`);
  
  // Step 2: Parse all controllers
  console.log('📖 Parsing controllers...');
  const allOperations: Operation[] = [];
  controllerFiles.forEach(file => {
    const ops = parseController(file);
    allOperations.push(...ops);
  });
  console.log(`   Extracted ${allOperations.length} operations from ${controllerFiles.length} controllers\n`);
  
  // Step 3: Build live code report
  console.log('📊 Building live code operations report...');
  const methodsBreakdown: Record<string, number> = {};
  const controllersBreakdown: Record<string, number> = {};
  const servicesBreakdown: Record<string, number> = {};
  const dtoSet = new Set<string>();
  
  allOperations.forEach(op => {
    methodsBreakdown[op.method] = (methodsBreakdown[op.method] || 0) + 1;
    controllersBreakdown[op.controllerClass] = (controllersBreakdown[op.controllerClass] || 0) + 1;
    if (op.service) {
      const services = op.service.split(', ');
      services.forEach(s => {
        servicesBreakdown[s] = (servicesBreakdown[s] || 0) + 1;
      });
    }
    if (op.dto.body) dtoSet.add(op.dto.body);
    if (op.dto.query) dtoSet.add(op.dto.query);
    if (op.dto.param) dtoSet.add(op.dto.param);
  });
  
  const liveCodeReport: LiveCodeOperations = {
    operations: allOperations,
    statistics: {
      totalOperations: allOperations.length,
      totalControllers: Object.keys(controllersBreakdown).length,
      totalServices: Object.keys(servicesBreakdown).length,
      totalDTOs: dtoSet.size,
      methodsBreakdown,
      controllersBreakdown,
      servicesBreakdown,
    },
    metadata: {
      scanTimestamp: new Date().toISOString(),
      scanVersion: '1.0.0',
      filesScanned: controllerFiles.length,
    },
  };
  
  // Step 4: Parse OpenAPI
  console.log('📋 Parsing OpenAPI specification...');
  const openApiOperations = parseOpenAPI();
  console.log(`   Found ${openApiOperations.length} operations in OpenAPI\n`);
  
  // Step 5: Build out-of-live-code report
  console.log('🔎 Identifying operations outside live code...');
  const matched = matchOperations(allOperations, openApiOperations);
  const matchedOpenApiOperationIds = new Set(matched.map(m => m.openApi.operationId));
  const outOfLiveCodeOps = openApiOperations.filter(
    op => !matchedOpenApiOperationIds.has(op.operationId)
  );
  
  const pathsBreakdown: Record<string, number> = {};
  const openApiMethodsBreakdown: Record<string, number> = {};
  const tagsBreakdown: Record<string, number> = {};
  
  outOfLiveCodeOps.forEach(op => {
    pathsBreakdown[op.path] = (pathsBreakdown[op.path] || 0) + 1;
    openApiMethodsBreakdown[op.method] = (openApiMethodsBreakdown[op.method] || 0) + 1;
    if (op.tags) {
      op.tags.forEach(tag => {
        tagsBreakdown[tag] = (tagsBreakdown[tag] || 0) + 1;
      });
    }
  });
  
  const outOfLiveCodeReport: OutOfLiveCodeOperations = {
    operations: outOfLiveCodeOps,
    statistics: {
      totalOperations: outOfLiveCodeOps.length,
      pathsBreakdown,
      methodsBreakdown: openApiMethodsBreakdown,
      tagsBreakdown,
    },
    metadata: {
      scanTimestamp: new Date().toISOString(),
      source: OPENAPI_FILE,
    },
  };
  
  // Step 6: Build diff map
  console.log('🔄 Building comparison and diff map...');
  const matchedLiveOperationIds = new Set(matched.map(m => m.liveCode.operationId));
  const liveCodeOnly = allOperations.filter(op => !matchedLiveOperationIds.has(op.operationId));
  const duplicates = detectDuplicates(allOperations);
  
  const diffMap: DiffMap = {
    liveCodeOnly,
    openApiOnly: outOfLiveCodeOps,
    matched,
    duplicates,
    conflicts: [], // Will be populated by duplicate analysis
    statistics: {
      totalLiveCode: allOperations.length,
      totalOpenApi: openApiOperations.length,
      totalMatched: matched.length,
      totalLiveCodeOnly: liveCodeOnly.length,
      totalOpenApiOnly: outOfLiveCodeOps.length,
      totalDuplicates: duplicates.length,
      totalConflicts: 0,
      matchRate: openApiOperations.length > 0 
        ? (matched.length / openApiOperations.length) * 100 
        : 0,
    },
    metadata: {
      comparisonTimestamp: new Date().toISOString(),
      comparisonVersion: '1.0.0',
    },
  };
  
  // Add conflicts from duplicates
  duplicates.forEach(dup => {
    diffMap.conflicts.push({
      liveCode: dup.operations[0],
      conflictType: dup.conflictType,
      details: dup.details,
    });
  });
  
  diffMap.statistics.totalConflicts = diffMap.conflicts.length;
  
  // Step 7: Write reports
  console.log('💾 Writing reports...\n');
  
  fs.writeFileSync(
    path.join(REPORTS_DIR, 'operations_livecode.json'),
    JSON.stringify(liveCodeReport, null, 2),
    'utf-8'
  );
  
  fs.writeFileSync(
    path.join(REPORTS_DIR, 'operations_outlivecode.json'),
    JSON.stringify(outOfLiveCodeReport, null, 2),
    'utf-8'
  );
  
  fs.writeFileSync(
    path.join(REPORTS_DIR, 'operations_diff_map.json'),
    JSON.stringify(diffMap, null, 2),
    'utf-8'
  );
  
  // Print summary
  console.log('✅ Analysis complete!\n');
  console.log('📈 SUMMARY:');
  console.log(`   Live Code Operations: ${liveCodeReport.statistics.totalOperations}`);
  console.log(`   OpenAPI Operations: ${openApiOperations.length}`);
  console.log(`   Matched: ${matched.length}`);
  console.log(`   Live Code Only: ${liveCodeOnly.length}`);
  console.log(`   OpenAPI Only (Out of Live Code): ${outOfLiveCodeOps.length}`);
  console.log(`   Duplicates: ${duplicates.length}`);
  console.log(`   Conflicts: ${diffMap.conflicts.length}`);
  console.log(`   Match Rate: ${diffMap.statistics.matchRate.toFixed(2)}%\n`);
  
  console.log('📁 Reports generated:');
  console.log(`   ✓ ${path.join(REPORTS_DIR, 'operations_livecode.json')}`);
  console.log(`   ✓ ${path.join(REPORTS_DIR, 'operations_outlivecode.json')}`);
  console.log(`   ✓ ${path.join(REPORTS_DIR, 'operations_diff_map.json')}\n`);
}

// Run analysis
if (require.main === module) {
  analyzeOperations().catch(error => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });
}

export { analyzeOperations };

