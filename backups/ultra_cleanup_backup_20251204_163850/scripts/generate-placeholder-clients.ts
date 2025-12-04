/**
 * Generate Placeholder Clients Script
 * 
 * This script generates placeholder clients for all services
 * with service flags support until orval generation works.
 * 
 * Run: tsx scripts/generate-placeholder-clients.ts
 */

import { readFileSync, writeFileSync } from 'fs';
import { parse } from 'yaml';
import { join } from 'path';

const MASTER_OPENAPI = join(process.cwd(), 'oas/Master_OpenAPI.yaml');
const CLIENTS_DIR = join(process.cwd(), 'libs/shared/api-clients/src');

const SERVICES = [
  'dsh', 'wlt', 'arb', 'esf', 'mrf', 'knz', 'amn', 'kwd', 'snd', 'partner', 'assets', 'fin', 'hr'
];

interface OpenAPISpec {
  paths: Record<string, Record<string, { operationId?: string }>>;
}

function extractOperations(spec: OpenAPISpec, servicePrefix: string): string[] {
  const operations: string[] = [];
  
  for (const [path, methods] of Object.entries(spec.paths)) {
    for (const [method, operation] of Object.entries(methods)) {
      if (operation.operationId && operation.operationId.startsWith(`${servicePrefix}_`)) {
        operations.push(operation.operationId);
      }
    }
  }
  
  return [...new Set(operations)].sort();
}

function generatePlaceholderClient(service: string, operations: string[]): string {
  const serviceUpper = service.toUpperCase();
  const operationsList = operations.map(op => `  '${op}'`).join(',\n');
  
  return `/**
 * ${serviceUpper} API Client - Placeholder with Service Flags Support
 * 
 * This is a placeholder client that will be replaced by orval-generated client.
 * It includes service flags checking to allow enabling/disabling from admin dashboard.
 * 
 * DO NOT EDIT MANUALLY - will be replaced by orval generation.
 * 
 * Run \`pnpm oas:all\` to regenerate with real implementation.
 */

import { createPlaceholderClient, ServiceDisabledError, EndpointDisabledError } from './placeholder-client';

// ${serviceUpper} Service Operations (extracted from Master_OpenAPI.yaml)
const ${serviceUpper}_OPERATIONS = [
${operationsList}
];

/**
 * ${serviceUpper} API Client
 * 
 * This client provides access to all ${serviceUpper} service endpoints.
 * Service and endpoint flags can be controlled from the admin dashboard.
 * 
 * @example
 * \`\`\`typescript
 * import { ${service}Client } from '@bthwani/api-clients';
 * 
 * // This will check service flags before execution
 * const result = await ${service}Client.${operations[0] || 'operation'}();
 * \`\`\`
 */
export const ${service}Client = createPlaceholderClient<typeof ${service}Client>(
  '${service}',
  ${serviceUpper}_OPERATIONS
);

// Export error types for error handling
export { ServiceDisabledError, EndpointDisabledError };
`;
}

async function main() {
  console.log('🔍 Loading Master_OpenAPI.yaml...');
  const specContent = readFileSync(MASTER_OPENAPI, 'utf-8');
  const spec = parse(specContent) as OpenAPISpec;
  
  console.log('📝 Generating placeholder clients...\n');
  
  for (const service of SERVICES) {
    const operations = extractOperations(spec, service);
    
    if (operations.length === 0) {
      console.log(`⚠️  ${service}: No operations found, skipping`);
      continue;
    }
    
    const clientContent = generatePlaceholderClient(service, operations);
    const clientPath = join(CLIENTS_DIR, `${service}.client.ts`);
    
    writeFileSync(clientPath, clientContent, 'utf-8');
    console.log(`✅ ${service}: Generated with ${operations.length} operations`);
  }
  
  console.log('\n✅ All placeholder clients generated!');
  console.log('📝 Note: These will be replaced by orval-generated clients once generation works.');
}

main().catch(console.error);

