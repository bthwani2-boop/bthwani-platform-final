/**
 * Wave-5: Discover HTTP Calls Script
 * 
 * Finds all HTTP calls (axios/fetch) for a specific service in a surface
 * and generates traceability CSV
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from 'fs';
import { join, relative } from 'path';

interface HttpCall {
  file: string;
  line: number;
  method: string;
  url: string;
  component?: string;
  hook?: string;
}

interface TraceabilityEntry {
  screen_id: string;
  component_or_hook: string;
  old_http_call: string;
  new_client_method: string;
  operation_id: string;
  status: 'pending' | 'migrated' | 'verified';
  test_coverage: string;
  notes?: string;
}

const SERVICES = ['dsh', 'wlt', 'arb', 'esf', 'mrf', 'knz', 'amn', 'kwd', 'snd', 'partner', 'assets', 'fin', 'hr'];
const SURFACES = ['app-user', 'app-captain', 'app-partner', 'app-field', 'dashboards'];

function findHttpCalls(dir: string, service: string): HttpCall[] {
  const calls: HttpCall[] = [];
  const servicePattern = new RegExp(`/api/(dls|${service})`, 'i');
  
  function walkDir(currentDir: string): void {
    const entries = readdirSync(currentDir);
    
    for (const entry of entries) {
      const fullPath = join(currentDir, entry);
      const stat = statSync(fullPath);
      
      if (stat.isDirectory()) {
        // Skip node_modules and build directories
        if (!entry.includes('node_modules') && !entry.includes('dist') && !entry.includes('.git')) {
          walkDir(fullPath);
        }
      } else if (stat.isFile() && (entry.endsWith('.ts') || entry.endsWith('.tsx') || entry.endsWith('.js') || entry.endsWith('.jsx'))) {
        try {
          const content = readFileSync(fullPath, 'utf-8');
          const lines = content.split('\n');
          
          lines.forEach((line, index) => {
            // Match axios calls
            const axiosMatch = line.match(/(axios|apiClient|client)\.(get|post|put|patch|delete)\(['"`]([^'"`]+)['"`]/);
            if (axiosMatch && servicePattern.test(axiosMatch[3])) {
              calls.push({
                file: relative(dir, fullPath),
                line: index + 1,
                method: axiosMatch[2].toUpperCase(),
                url: axiosMatch[3],
                component: extractComponentName(fullPath),
                hook: extractHookName(content, index),
              });
            }
            
            // Match fetch calls
            const fetchMatch = line.match(/fetch\(['"`]([^'"`]+)['"`]/);
            if (fetchMatch && servicePattern.test(fetchMatch[1])) {
              calls.push({
                file: relative(dir, fullPath),
                line: index + 1,
                method: 'GET', // Default, may need manual review
                url: fetchMatch[1],
                component: extractComponentName(fullPath),
                hook: extractHookName(content, index),
              });
            }
          });
        } catch (error) {
          // Skip files that can't be read
        }
      }
    }
  }
  
  walkDir(dir);
  return calls;
}

function extractComponentName(filePath: string): string {
  const match = filePath.match(/([^/\\]+)\.(tsx?|jsx?)$/);
  return match ? match[1] : 'Unknown';
}

function extractHookName(content: string, lineIndex: number): string {
  const lines = content.split('\n');
  const start = Math.max(0, lineIndex - 10);
  const context = lines.slice(start, lineIndex + 1).join('\n');
  
  // Try to find hook name (useHook, const hookName = ...)
  const hookMatch = context.match(/(?:const|function)\s+(\w+)\s*[=:]/);
  return hookMatch ? hookMatch[1] : '';
}

function mapUrlToOperationId(url: string, service: string): string {
  // Map common URL patterns to operationIds
  // This is a simplified mapping - may need manual review
  
  const patterns: Record<string, string> = {
    [`/api/dls/orders`]: `${service}_orders_list`,
    [`/api/dls/orders/{id}`]: `${service}_orders_get`,
    [`/api/dls/orders`]: `${service}_orders_create`, // POST
    [`/api/dls/orders/{id}/cancel`]: `${service}_orders_cancel`,
    [`/api/dls/orders/{id}/tracking`]: `${service}_orders_track`,
    [`/api/dls/captain/orders`]: `${service}_captain_orders_list`,
    [`/api/dls/captain/orders/{id}/accept`]: `${service}_captain_order_accept`,
    [`/api/dls/partner/orders`]: `${service}_partner_orders_list`,
    [`/api/dls/partner/orders/{id}/accept`]: `${service}_partner_order_accept`,
  };
  
  // Normalize URL (remove {id} placeholders)
  const normalized = url.replace(/\{[^}]+\}/g, '{id}');
  
  return patterns[normalized] || `${service}_unknown_${url.split('/').pop()}`;
}

function generateTraceabilityCSV(calls: HttpCall[], service: string, surface: string): TraceabilityEntry[] {
  const entries: TraceabilityEntry[] = [];
  
  for (const call of calls) {
    const operationId = mapUrlToOperationId(call.url, service);
    const newClientMethod = `${service}Client.${operationId}`;
    
    entries.push({
      screen_id: extractScreenId(call.file),
      component_or_hook: call.component || call.hook || call.file,
      old_http_call: `${call.method} ${call.url}`,
      new_client_method: newClientMethod,
      operation_id: operationId,
      status: 'pending',
      test_coverage: 'none',
      notes: `File: ${call.file}, Line: ${call.line}`,
    });
  }
  
  return entries;
}

function extractScreenId(filePath: string): string {
  // Try to extract screen ID from file path
  // e.g., apps/app-user/src/screens/orders/OrdersListScreen.tsx -> APP_USER_DSH_ORDERS
  const match = filePath.match(/screens\/([^/]+)\/([^/]+)/);
  if (match) {
    const [folder, file] = match.slice(1);
    return `${folder.toUpperCase()}_${file.replace(/Screen|Component|\.tsx?/g, '').toUpperCase()}`;
  }
  return 'UNKNOWN';
}

function writeCSV(entries: TraceabilityEntry[], outputPath: string): void {
  const headers = ['screen_id', 'component_or_hook', 'old_http_call', 'new_client_method', 'operation_id', 'status', 'test_coverage', 'notes'];
  const rows = entries.map(e => [
    e.screen_id,
    e.component_or_hook,
    e.old_http_call,
    e.new_client_method,
    e.operation_id,
    e.status,
    e.test_coverage,
    e.notes || '',
  ]);
  
  const csv = [headers.join(','), ...rows.map(r => r.map(c => `"${c}"`).join(','))].join('\n');
  writeFileSync(outputPath, csv, 'utf-8');
}

async function main() {
  const args = process.argv.slice(2);
  const service = args[0] || 'dsh';
  const surface = args[1] || 'app-user';
  
  if (!SERVICES.includes(service)) {
    console.error(`Invalid service: ${service}. Must be one of: ${SERVICES.join(', ')}`);
    process.exit(1);
  }
  
  if (!SURFACES.includes(surface)) {
    console.error(`Invalid surface: ${surface}. Must be one of: ${SURFACES.join(', ')}`);
    process.exit(1);
  }
  
  const surfaceDir = surface === 'dashboards' 
    ? join(process.cwd(), 'web', 'dashboards')
    : join(process.cwd(), 'apps', surface);
  
  if (!statSync(surfaceDir).isDirectory()) {
    console.error(`Surface directory not found: ${surfaceDir}`);
    process.exit(1);
  }
  
  console.log(`🔍 Discovering HTTP calls for ${service} in ${surface}...`);
  console.log(`📁 Scanning: ${surfaceDir}`);
  
  const calls = findHttpCalls(surfaceDir, service);
  console.log(`✅ Found ${calls.length} HTTP calls`);
  
  if (calls.length === 0) {
    console.log('⚠️  No HTTP calls found. Creating empty traceability file.');
  }
  
  const entries = generateTraceabilityCSV(calls, service, surface);
  const outputPath = join(surfaceDir, `TRACEABILITY_APIS_${service.toUpperCase()}.csv`);
  
  writeCSV(entries, outputPath);
  console.log(`✅ Traceability CSV written to: ${outputPath}`);
  console.log(`📊 Total entries: ${entries.length}`);
}

main().catch(console.error);

