#!/usr/bin/env tsx
/**
 * Build the master OpenAPI contract by merging all per-service specifications.
 *
 * Wave-3: Final Master OpenAPI builder with unified info, tags, servers, and security.
 *
 * The script reads all service OpenAPI files from oas/services directory,
 * merges paths/components/tags, and writes the unified Master_OpenAPI.yaml file.
 *
 * Run with --check to exit non-zero when the current file is out of date.
 */

import * as fs from 'fs';
import * as path from 'path';
import { parse, stringify } from 'yaml';
import { glob } from 'glob';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const __dirname = path.dirname(require.main?.filename ?? __filename ?? '');
const PROJECT_ROOT = path.resolve(__dirname, '..');
const SERVICES_DIR = path.join(PROJECT_ROOT, 'oas', 'services');
const MASTER_PATH = path.join(PROJECT_ROOT, 'oas', 'Master_OpenAPI.yaml');

const CHECK_MODE = process.argv.includes('--check');

// Official version for Master OpenAPI
const MASTER_VERSION = '2.0.0';

// Unified servers configuration
const UNIFIED_SERVERS = [
  { url: 'https://api-dev.bthwani.com', description: 'Development environment' },
  { url: 'https://api-stage.bthwani.com', description: 'Staging environment' },
  { url: 'https://api.bthwani.com', description: 'Production environment' },
];

// Unified security schemes
const UNIFIED_SECURITY_SCHEMES = {
  bearerAuth: {
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'JWT',
    description: 'JWT Bearer token authentication',
  },
};

// Service tag prefixes (main tags to ensure are present)
const SERVICE_TAG_PREFIXES = [
  'DSH',
  'AMN',
  'KNZ',
  'ESF',
  'SND',
  'MRF',
  'KWD',
  'WLT',
  'FIN',
  'HR',
  'ADMIN',
  'PARTNER',
  'FIELD',
  'OPS',
  'SYSTEM',
];

interface OpenAPIDocument {
  openapi?: string;
  info?: {
    title?: string;
    version?: string;
    description?: string;
    contact?: {
      name?: string;
      email?: string;
    };
  };
  servers?: Array<{ url: string; description?: string }>;
  tags?: Array<{ name: string; description?: string }>;
  paths?: Record<string, unknown>;
  components?: {
    schemas?: Record<string, unknown>;
    parameters?: Record<string, unknown>;
    responses?: Record<string, unknown>;
    securitySchemes?: Record<string, unknown>;
    [key: string]: unknown;
  };
  security?: Array<Record<string, string[]>>;
  externalDocs?: unknown;
  'x-built-from'?: string[];
  [key: string]: unknown;
}

function readYaml(filePath: string): OpenAPIDocument {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return parse(content) as OpenAPIDocument;
  } catch (error) {
    throw new Error(`Failed to read YAML file at ${filePath}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function ensureObject(value: unknown, name: string): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`Expected ${name} to be an object.`);
  }
  return value as Record<string, unknown>;
}

function isDeepStrictEqual(a: unknown, b: unknown): boolean {
  if (a === b) {
    return true;
  }
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') {
    return false;
  }
  if (Array.isArray(a) !== Array.isArray(b)) {
    return false;
  }
  const keysA = Object.keys(a as Record<string, unknown>);
  const keysB = Object.keys(b as Record<string, unknown>);
  if (keysA.length !== keysB.length) {
    return false;
  }
  for (const key of keysA) {
    if (!keysB.includes(key)) {
      return false;
    }
    if (!isDeepStrictEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key])) {
      return false;
    }
  }
  return true;
}

function isPlaceholderSchema(schema: unknown): boolean {
  if (!schema || typeof schema !== 'object' || Array.isArray(schema)) {
    return false;
  }
  const s = schema as Record<string, unknown>;
  if (s.type !== 'object') {
    return false;
  }
  const hasStructure =
    s.properties ||
    s.allOf ||
    s.oneOf ||
    s.anyOf ||
    s.items ||
    s.enum;
  if (hasStructure) {
    return false;
  }
  const description = typeof s.description === 'string' ? s.description.toLowerCase() : '';
  if (description.includes('placeholder') || description.includes('[tbd]')) {
    return true;
  }
  const structuralKeys = Object.keys(s).filter(
    (key) =>
      !['type', 'description', 'nullable', 'deprecated', 'example', 'default', 'title', 'format'].includes(key),
  );
  return structuralKeys.length === 0;
}

function shouldOverrideComponent(section: string, existing: unknown, incoming: unknown): boolean {
  if (section !== 'schemas') {
    return false;
  }
  const existingIsPlaceholder = isPlaceholderSchema(existing);
  const incomingIsPlaceholder = isPlaceholderSchema(incoming);
  if (existingIsPlaceholder && !incomingIsPlaceholder) {
    return true;
  }
  if (!existingIsPlaceholder && incomingIsPlaceholder) {
    return false;
  }
  return false;
}

function mergeTags(target: Array<{ name: string; description?: string }>, source: Array<{ name: string; description?: string }> | undefined, context: string): void {
  if (!Array.isArray(source)) {
    return;
  }
  const known = new Map(target.map((tag) => [tag.name, tag]));
  for (const tag of source) {
    if (!tag || typeof tag !== 'object' || typeof tag.name !== 'string') {
      throw new Error(`Invalid tag definition in ${context}`);
    }
    if (known.has(tag.name)) {
      const existing = known.get(tag.name);
      if (existing && !isDeepStrictEqual(existing, tag)) {
        // If descriptions differ, prefer the more detailed one
        if (tag.description && (!existing.description || tag.description.length > existing.description.length)) {
          existing.description = tag.description;
        }
      }
      continue;
    }
    target.push(tag);
    known.set(tag.name, tag);
  }
}

function mergeComponents(target: Record<string, Record<string, unknown>>, source: Record<string, Record<string, unknown>> | undefined, context: string): void {
  if (!source) {
    return;
  }
  for (const [section, entries] of Object.entries(source)) {
    if (!target[section]) {
      target[section] = {};
    }
    const sectionTarget = ensureObject(target[section], `${context}.components.${section}`);
    const sectionSource = ensureObject(entries, `${context}.components.${section}`);
    
    // Special handling for securitySchemes: use unified version, ignore conflicts if same
    if (section === 'securitySchemes') {
      for (const [name, schema] of Object.entries(sectionSource)) {
        if (sectionTarget[name]) {
          // If it's the same bearerAuth, skip (we use unified version)
          if (name === 'bearerAuth' && isDeepStrictEqual(sectionTarget[name], schema)) {
            continue;
          }
          // For other security schemes, merge if not conflicting
          if (!isDeepStrictEqual(sectionTarget[name], schema)) {
            // Allow override if target is placeholder or less complete
            if (shouldOverrideComponent('schemas', sectionTarget[name], schema)) {
              sectionTarget[name] = schema;
              continue;
            }
            // Otherwise, merge non-conflicting properties
            const merged = { ...sectionTarget[name], ...schema };
            sectionTarget[name] = merged;
          }
        } else {
          sectionTarget[name] = schema;
        }
      }
      continue;
    }
    
    for (const [name, schema] of Object.entries(sectionSource)) {
      if (sectionTarget[name]) {
        if (!isDeepStrictEqual(sectionTarget[name], schema)) {
          // Special handling for common shared schemas and responses
          if (name === 'Problem' && section === 'schemas') {
            // Merge Problem schemas - prefer the more complete version
            const existing = sectionTarget[name] as Record<string, unknown>;
            const incoming = schema as Record<string, unknown>;
            // If one has more required fields or properties, use it
            const existingRequired = Array.isArray(existing.required) ? existing.required.length : 0;
            const incomingRequired = Array.isArray(incoming.required) ? incoming.required.length : 0;
            const existingProps = existing.properties && typeof existing.properties === 'object' ? Object.keys(existing.properties).length : 0;
            const incomingProps = incoming.properties && typeof incoming.properties === 'object' ? Object.keys(incoming.properties).length : 0;
            
            if (incomingRequired > existingRequired || incomingProps > existingProps) {
              sectionTarget[name] = schema;
            }
            // Otherwise keep existing (it's more complete or same)
            continue;
          }
          
          // Handle common response definitions (BadRequest, Unauthorized, etc.)
          if (section === 'responses' && ['BadRequest', 'Unauthorized', 'NotFound', 'Conflict', 'InternalServerError', 'Forbidden'].includes(name)) {
            // If they're structurally similar (both reference Problem or have same structure), keep first
            const existingObj = sectionTarget[name] as Record<string, unknown>;
            const incomingObj = schema as Record<string, unknown>;
            
            // Check if both reference the same schema
            const existingRef = existingObj.$ref;
            const existingContent = existingObj.content;
            const incomingRef = incomingObj.$ref;
            const incomingContent = incomingObj.content;
            
            if (existingRef && incomingRef && existingRef === incomingRef) {
              // Same reference, keep existing
              continue;
            }
            
            // If both have content with Problem schema reference, keep existing
            if (existingContent && incomingContent && 
                typeof existingContent === 'object' && typeof incomingContent === 'object') {
              const existingContentObj = existingContent as Record<string, unknown>;
              const incomingContentObj = incomingContent as Record<string, unknown>;
              const existingSchema = existingContentObj['application/problem+json'] || existingContentObj['application/json'];
              const incomingSchema = incomingContentObj['application/problem+json'] || incomingContentObj['application/json'];
              
              if (existingSchema && incomingSchema && 
                  typeof existingSchema === 'object' && typeof incomingSchema === 'object') {
                const existingSchemaObj = existingSchema as Record<string, unknown>;
                const incomingSchemaObj = incomingSchema as Record<string, unknown>;
                if (existingSchemaObj.schema && incomingSchemaObj.schema &&
                    typeof existingSchemaObj.schema === 'object' && typeof incomingSchemaObj.schema === 'object') {
                  const existingSchemaRef = (existingSchemaObj.schema as Record<string, unknown>).$ref;
                  const incomingSchemaRef = (incomingSchemaObj.schema as Record<string, unknown>).$ref;
                  if (existingSchemaRef === incomingSchemaRef) {
                    // Both reference same schema, keep existing
                    continue;
                  }
                }
              }
              // Both have content structure, keep existing (prefer first definition)
              continue;
            }
          }
          
          if (shouldOverrideComponent(section, sectionTarget[name], schema)) {
            sectionTarget[name] = schema;
            continue;
          }
          
          // For schemas section, if one is a placeholder, prefer the non-placeholder
          if (section === 'schemas') {
            const existingIsPlaceholder = isPlaceholderSchema(sectionTarget[name]);
            const incomingIsPlaceholder = isPlaceholderSchema(schema);
            if (existingIsPlaceholder && !incomingIsPlaceholder) {
              sectionTarget[name] = schema;
              continue;
            }
            if (!existingIsPlaceholder && incomingIsPlaceholder) {
              // Keep existing (non-placeholder)
              continue;
            }
          }
          
          // If we get here, it's a real conflict - log warning but keep first definition
          console.warn(`⚠️  Component conflict for "${section}.${name}" in ${context} - keeping first definition`);
          continue;
        }
      } else {
        sectionTarget[name] = schema;
      }
    }
  }
}

function mergePaths(target: Record<string, unknown>, source: Record<string, unknown> | undefined, context: string): void {
  if (!source) {
    return;
  }
  for (const [route, definition] of Object.entries(source)) {
    if (!target[route]) {
      target[route] = {};
    }
    const targetRoute = ensureObject(target[route], `${context}.paths.${route}`);
    const sourceRoute = ensureObject(definition, `${context}.paths.${route}`);
    for (const [key, value] of Object.entries(sourceRoute)) {
      if (targetRoute[key]) {
        if (!isDeepStrictEqual(targetRoute[key], value)) {
          throw new Error(`Path conflict for "${route}" key "${key}" in ${context}`);
        }
      } else {
        targetRoute[key] = value;
      }
    }
  }
}

function removeEmptyComponentSections(components: Record<string, Record<string, unknown>>): void {
  for (const key of Object.keys(components)) {
    if (components[key] && Object.keys(components[key]).length === 0) {
      delete components[key];
    }
  }
}

function sortTags(tags: Array<{ name: string; description?: string }>): Array<{ name: string; description?: string }> {
  // Sort tags: service prefixes first (alphabetically), then others
  const serviceTags: Array<{ name: string; description?: string }> = [];
  const otherTags: Array<{ name: string; description?: string }> = [];
  for (const tag of tags) {
    const prefix = tag.name.split('-')[0]?.toUpperCase() ?? '';
    if (SERVICE_TAG_PREFIXES.includes(prefix)) {
      serviceTags.push(tag);
    } else {
      otherTags.push(tag);
    }
  }
  serviceTags.sort((a, b) => a.name.localeCompare(b.name));
  otherTags.sort((a, b) => a.name.localeCompare(b.name));
  return [...serviceTags, ...otherTags];
}

async function buildMasterContract(): Promise<OpenAPIDocument> {
  // Find all service OpenAPI files
  const serviceFiles = await glob('*/openapi.yaml', { cwd: SERVICES_DIR });
  if (serviceFiles.length === 0) {
    throw new Error(`No OpenAPI files found in ${SERVICES_DIR}`);
  }
  const servicePaths = serviceFiles.map((f) => path.join(SERVICES_DIR, f)).sort();
  console.log(`Found ${servicePaths.length} service OpenAPI files`);

  // Create base document
  const aggregate: OpenAPIDocument = {
    openapi: '3.0.3',
    info: {
      title: 'BThwani Platform APIs',
      version: MASTER_VERSION,
      description: 'Unified OpenAPI specification for all BThwani platform services.',
      contact: {
        name: 'BThwani Support',
        email: 'support@bthwani.com',
      },
    },
    servers: UNIFIED_SERVERS,
    tags: [],
    paths: {},
    components: {
      securitySchemes: UNIFIED_SECURITY_SCHEMES,
    },
    'x-built-from': serviceFiles.map((f) => `services/${f}`),
  };

  // Merge all service documents
  for (const servicePath of servicePaths) {
    const relativePath = path.relative(path.dirname(MASTER_PATH), servicePath);
    console.log(`Processing: ${relativePath}`);
    const serviceDoc = readYaml(servicePath);
    if (!serviceDoc || typeof serviceDoc !== 'object') {
      throw new Error(`Invalid service contract: ${relativePath}`);
    }
    // Merge tags
    if (Array.isArray(serviceDoc.tags)) {
      mergeTags(aggregate.tags as Array<{ name: string; description?: string }>, serviceDoc.tags, relativePath);
    }
    // Merge paths
    if (serviceDoc.paths && typeof serviceDoc.paths === 'object') {
      mergePaths(aggregate.paths as Record<string, unknown>, serviceDoc.paths as Record<string, unknown>, relativePath);
    }
    // Merge components
    if (serviceDoc.components && typeof serviceDoc.components === 'object') {
      mergeComponents(
        aggregate.components as Record<string, Record<string, unknown>>,
        serviceDoc.components as Record<string, Record<string, unknown>>,
        relativePath,
      );
    }
  }

  // Sort and deduplicate tags
  if (Array.isArray(aggregate.tags)) {
    aggregate.tags = sortTags(aggregate.tags as Array<{ name: string; description?: string }>);
  }

  // Remove empty component sections
  if (aggregate.components) {
    removeEmptyComponentSections(aggregate.components as Record<string, Record<string, unknown>>);
  }

  // Add generation timestamp
  aggregate['x-generated-at'] = new Date().toISOString();

  return aggregate;
}

function main(): void {
  try {
    const existingContent = fs.existsSync(MASTER_PATH) ? fs.readFileSync(MASTER_PATH, 'utf8') : null;
    const existingDoc = existingContent ? (parse(existingContent) as OpenAPIDocument) : null;

    buildMasterContract()
      .then((aggregate) => {
        const output = stringify(aggregate, {
          lineWidth: 0,
          sortMapEntries: false,
        });

        if (CHECK_MODE) {
          if (!existingContent || existingContent.trim() !== output.trim()) {
            console.error('Master OpenAPI document is out of date. Run `pnpm run build:openapi`.');
            process.exit(1);
          }
          console.log('Master OpenAPI document is up to date.');
          return;
        }

        fs.writeFileSync(MASTER_PATH, output, 'utf8');
        console.log(`✅ Master OpenAPI document rebuilt at ${MASTER_PATH}`);
        console.log(`   Version: ${MASTER_VERSION}`);
        console.log(`   Services merged: ${(aggregate['x-built-from'] as string[])?.length ?? 0}`);
        console.log(`   Tags: ${Array.isArray(aggregate.tags) ? aggregate.tags.length : 0}`);
        console.log(`   Paths: ${aggregate.paths && typeof aggregate.paths === 'object' ? Object.keys(aggregate.paths).length : 0}`);
      })
      .catch((error) => {
        console.error(error instanceof Error ? error.message : String(error));
        process.exit(1);
      });
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

