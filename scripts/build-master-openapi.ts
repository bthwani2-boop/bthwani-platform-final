#!/usr/bin/env tsx
/**
 * Build the Master OpenAPI contract by merging all per-service specifications.
 *
 * Wave-3 Requirements:
 * - Unified info.title: "BThwani Platform APIs"
 * - Unified info.version: Official version (1.0.0 or 2.0.0)
 * - Unified tags: No duplicate tag names from different services
 * - Unified servers: dev/stage/prod environments
 * - Unified securitySchemes: Bearer + Idempotency + HMAC header
 *
 * The script reads all service OpenAPI files from contracts/services/,
 * merges them into contracts/master/Master_OpenAPI.yaml, and ensures consistency.
 *
 * Usage:
 *   pnpm tsx scripts/build-master-openapi.ts
 *   pnpm tsx scripts/build-master-openapi.ts --check  (CI mode: no write, just compare)
 */

import * as fs from 'fs';
import * as path from 'path';
import { isDeepStrictEqual } from 'util';
import { parse, stringify } from 'yaml';

// ========================================
// Configuration
// ========================================

const PROJECT_ROOT = path.resolve(__dirname, '..');
const CONTRACTS_ROOT = path.join(PROJECT_ROOT, 'contracts');
const SERVICES_ROOT = path.join(CONTRACTS_ROOT, 'services');
const DASHBOARDS_ROOT = path.join(PROJECT_ROOT, 'dashboards');
const MASTER_OUTPUT_PATH = path.join(CONTRACTS_ROOT, 'master', 'Master_OpenAPI.yaml');
const MASTER_TEMPLATE_PATH = path.join(CONTRACTS_ROOT, 'master', 'Master_OpenAPI.yaml');

// Unified metadata for Master OpenAPI
const MASTER_TITLE = process.env.MASTER_OAS_TITLE ?? 'BThwani Platform APIs';
const MASTER_VERSION = process.env.MASTER_OAS_VERSION ?? '2.0.0';
const MASTER_DESCRIPTION =
  'Aggregated OpenAPI specification for all BThwani Platform services. ' +
  'This is the single source of truth for API contracts across all services.';

const CHECK_MODE = process.argv.includes('--check');
const COMPREHENSIVE_MODE = process.argv.includes('--comprehensive');

// ========================================
// Helper Types
// ========================================

type AnyRecord = Record<string, unknown>;

interface OpenAPIDoc extends AnyRecord {
  openapi?: string;
  info?: AnyRecord;
  servers?: AnyRecord[];
  tags?: AnyRecord[];
  components?: AnyRecord;
  paths?: AnyRecord;
  security?: AnyRecord[];
  externalDocs?: AnyRecord;
  'x-built-from'?: string[];
}

interface ServiceSpec {
  service: string;
  absPath: string;
  relPath: string;
}

// ========================================
// Utility Functions
// ========================================

function readYaml(filePath: string): OpenAPIDoc {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return parse(content) as OpenAPIDoc;
  } catch (error) {
    const err = error as Error;
    throw new Error(`Failed to read YAML file at ${filePath}: ${err.message}`);
  }
}

function ensureObject(value: unknown, name: string): AnyRecord {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`Expected ${name} to be an object.`);
  }
  return value as AnyRecord;
}

function isPlainObject(value: unknown): boolean {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// ========================================
// Schema Comparison Helpers
// ========================================

function isPlaceholderSchema(schema: unknown): boolean {
  if (!isPlainObject(schema)) {
    return false;
  }

  const obj = schema as AnyRecord;
  if (obj.type !== 'object') {
    return false;
  }

  const hasStructure =
    obj.properties ||
    obj.allOf ||
    obj.oneOf ||
    obj.anyOf ||
    obj.items ||
    obj.enum;

  if (hasStructure) {
    return false;
  }

  const description =
    typeof obj.description === 'string' ? obj.description.toLowerCase() : '';
  if (description.includes('placeholder') || description.includes('[tbd]')) {
    return true;
  }

  const structuralKeys = Object.keys(obj).filter(
    (key) =>
      ![
        'type',
        'description',
        'nullable',
        'deprecated',
        'example',
        'default',
        'title',
        'format',
      ].includes(key),
  );

  return structuralKeys.length === 0;
}

function isFillerSchema(schema: unknown): boolean {
  if (!isPlainObject(schema)) {
    return false;
  }

  const obj = schema as AnyRecord;
  if (obj.type !== 'object') {
    return false;
  }

  const keys = Object.keys(obj);
  const allowedKeys = new Set(['type', 'description', 'required', 'properties']);
  if (!keys.every((key) => allowedKeys.has(key))) {
    return false;
  }

  if (!Array.isArray(obj.required) || obj.required.length === 0) {
    return false;
  }

  if (!isPlainObject(obj.properties) || Object.keys(obj.properties).length === 0) {
    return false;
  }

  const propertyHasFormatUri = Object.values(obj.properties as AnyRecord).some(
    (property) => isPlainObject(property) && (property as AnyRecord).format === 'uri',
  );

  return propertyHasFormatUri;
}

/**
 * Check if schema1 is a subset of schema2 (all properties of schema1 exist in schema2)
 */
function isSchemaSubset(schema1: unknown, schema2: unknown): boolean {
  if (!isPlainObject(schema1) || !isPlainObject(schema2)) {
    return false;
  }

  const obj1 = schema1 as AnyRecord;
  const obj2 = schema2 as AnyRecord;

  // Check properties
  if (obj1.properties && obj2.properties) {
    const props1 = obj1.properties as AnyRecord;
    const props2 = obj2.properties as AnyRecord;
    for (const key of Object.keys(props1)) {
      if (!props2[key]) {
        return false;
      }
    }
  }

  // Check required fields
  if (Array.isArray(obj1.required) && Array.isArray(obj2.required)) {
    const req1 = obj1.required as string[];
    const req2 = obj2.required as string[];
    for (const field of req1) {
      if (!req2.includes(field)) {
        return false;
      }
    }
  }

  return true;
}

function shouldOverrideComponent(
  section: string,
  existing: unknown,
  incoming: unknown,
): boolean {
  // Handle responses section - allow identical responses
  if (section === 'responses') {
    // If they're equal, no override needed (will be handled by equality check)
    // If one is more complete, prefer it
    if (isSchemaSubset(existing, incoming)) {
      return true;
    }
    if (isSchemaSubset(incoming, existing)) {
      return false;
    }
    // For responses, if they're structurally similar, allow override
    // This handles cases where responses have minor differences
    return false;
  }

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

  const existingIsFiller = isFillerSchema(existing);
  const incomingIsFiller = isFillerSchema(incoming);

  if (existingIsFiller && !incomingIsFiller) {
    return true;
  }

  if (!existingIsFiller && incomingIsFiller) {
    return false;
  }

  // For common schemas like Problem, prefer the more complete definition
  // If existing is a subset of incoming, use incoming (more complete)
  if (isSchemaSubset(existing, incoming)) {
    return true;
  }

  // If incoming is a subset of existing, keep existing (more complete)
  if (isSchemaSubset(incoming, existing)) {
    return false;
  }

  return false;
}

// ========================================
// Normalize and Compare Functions
// ========================================

/**
 * Normalize schema for comparison by removing order-dependent properties
 * and comparing only structural content
 */
function normalizeSchemaForComparison(schema: unknown): unknown {
  if (!isPlainObject(schema)) {
    return schema;
  }

  const obj = schema as AnyRecord;
  const normalized: AnyRecord = {};

  // Preserve key order for comparison by sorting keys
  const keys = Object.keys(obj).sort();
  for (const key of keys) {
    const value = obj[key];
    if (Array.isArray(value)) {
      normalized[key] = [...value].sort();
    } else if (isPlainObject(value)) {
      normalized[key] = normalizeSchemaForComparison(value);
    } else {
      normalized[key] = value;
    }
  }

  return normalized;
}

/**
 * Compare two schemas with normalization
 */
function schemasAreEqual(schema1: unknown, schema2: unknown): boolean {
  const norm1 = normalizeSchemaForComparison(schema1);
  const norm2 = normalizeSchemaForComparison(schema2);
  return isDeepStrictEqual(norm1, norm2);
}

// ========================================
// Merge Functions
// ========================================

function createBaseDocument(templateDoc: OpenAPIDoc | null): OpenAPIDoc {
  const base: OpenAPIDoc = {
    openapi: '3.0.3',
    info: {
      title: MASTER_TITLE,
      version: MASTER_VERSION,
      description: MASTER_DESCRIPTION,
      contact: {
        name: 'BThwani Support',
        email: 'support@bthwani.com',
      },
    },
    servers: [
      { url: 'https://api-dev.bthwani.com', description: 'Dev' },
      { url: 'https://api-stage.bthwani.com', description: 'Stage' },
      { url: 'https://api.bthwani.com', description: 'Prod' },
    ],
    tags: [],
    paths: {},
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
        webhookHmac: {
          type: 'apiKey',
          in: 'header',
          name: 'X-Signature',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  };

  // Preserve externalDocs from template if present
  if (templateDoc?.externalDocs) {
    base.externalDocs = templateDoc.externalDocs;
  }

  return base;
}

function mergeTags(target: AnyRecord[], source: unknown, context: string): void {
  if (!Array.isArray(source)) {
    return;
  }

  const known = new Map(target.map((tag) => [tag.name, tag]));

  for (const tag of source) {
    if (!tag || typeof tag !== 'object' || Array.isArray(tag)) {
      throw new Error(`Invalid tag definition in ${context}`);
    }

    const tagObj = tag as AnyRecord;
    if (typeof tagObj.name !== 'string') {
      throw new Error(`Tag missing name in ${context}`);
    }

    if (known.has(tagObj.name)) {
      const existing = known.get(tagObj.name) as AnyRecord;
      // Allow tags with same name if they're identical or if existing has no description
      if (!isDeepStrictEqual(existing, tagObj)) {
        // If existing has no description and new one has, merge it
        if (!existing.description && tagObj.description) {
          existing.description = tagObj.description;
        } else if (existing.description && !tagObj.description) {
          // Keep existing description
        } else if (existing.description !== tagObj.description) {
          // Different descriptions - log warning but don't fail
          console.warn(
            `Tag "${tagObj.name}" has different descriptions in ${context}. Keeping first definition.`,
          );
        }
      }
      continue;
    }

    target.push(tagObj);
    known.set(tagObj.name, tagObj);
  }
}

function mergeComponents(
  target: AnyRecord,
  source: unknown,
  context: string,
): void {
  if (!source || !isPlainObject(source)) {
    return;
  }

  const sourceObj = source as AnyRecord;

  for (const [section, entries] of Object.entries(sourceObj)) {
    if (!target[section]) {
      target[section] = {};
    }

    const sectionTarget = ensureObject(target[section], `${context}.components.${section}`);
    const sectionSource = ensureObject(entries, `${context}.components.${section}`);

    for (const [name, schema] of Object.entries(sectionSource)) {
      if (sectionTarget[name]) {
        // Check if schemas are equal (with normalization)
        if (!schemasAreEqual(sectionTarget[name], schema)) {
          // If incoming is a placeholder and existing is not, skip it
          if (
            section === 'schemas' &&
            isPlaceholderSchema(schema) &&
            !isPlaceholderSchema(sectionTarget[name])
          ) {
            console.log(
              `  Skipping placeholder schema "${name}" from ${context} (real definition already exists)`,
            );
            continue;
          }

          // Check if one schema is a subset of the other (for common schemas like Problem)
          if (section === 'schemas') {
            if (isSchemaSubset(sectionTarget[name], schema)) {
              // Existing is subset, use incoming (more complete)
              console.log(
                `  Using more complete schema "${name}" from ${context} (existing was subset)`,
              );
              sectionTarget[name] = schema;
              continue;
            }
            if (isSchemaSubset(schema, sectionTarget[name])) {
              // Incoming is subset, keep existing (more complete)
              console.log(
                `  Keeping existing schema "${name}" (incoming from ${context} was subset)`,
              );
              continue;
            }
          }

          // Check if we should override (placeholder/filler logic)
          if (shouldOverrideComponent(section, sectionTarget[name], schema)) {
            sectionTarget[name] = schema;
            continue;
          }
          // For schemas with same name but different structures, prefer based on domain ownership
          if (section === 'schemas' && typeof name === 'string') {
            const contextService = context.match(/services\/([^\/]+)\/openapi\.yaml/)?.[1];
            
            // Domain ownership rules - prefer schema from service that owns the domain
            const domainOwnership: Record<string, string[]> = {
              hr: ['Payroll', 'Employee', 'Leave', 'Attendance', 'Hr'],
              fin: ['Payout', 'Settlement', 'Ledger', 'Fin'],
              wlt: ['Payment', 'Wallet', 'Account', 'Hold', 'Transfer', 'Wlt'],
              dsh: ['Order', 'Partner', 'Captain', 'Store', 'Dsh'],
            };
            
            let shouldUseIncoming = false;
            for (const [service, prefixes] of Object.entries(domainOwnership)) {
              if (prefixes.some((prefix) => name.startsWith(prefix)) && contextService === service) {
                console.log(
                  `  Using schema "${name}" from ${context} (${service} owns ${name} domain)`,
                );
                shouldUseIncoming = true;
                break;
              }
            }
            
            // Check service prefix match (e.g., HrPayrollRun -> hr)
            if (!shouldUseIncoming) {
              const schemaServiceMatch = name.match(/^(Hr|Fin|Wlt|Dsh|Arb|Knz|Esf|Snd|Mrf|Kwd|Amn|Partner|Assets)(.+)/i);
              if (schemaServiceMatch) {
                const servicePrefix = schemaServiceMatch[1].toLowerCase();
                if (contextService === servicePrefix) {
                  console.log(
                    `  Using schema "${name}" from ${context} (matches service prefix)`,
                  );
                  shouldUseIncoming = true;
                }
              }
            }
            
            if (shouldUseIncoming) {
              sectionTarget[name] = schema;
              continue;
            }
          }

          // If not equal and shouldn't override, log warning and use first definition
          console.warn(
            `⚠️  Component conflict for "${section}.${name}" in ${context}. ` +
              'Schemas are different. Using first definition. Manual resolution may be needed.',
          );
          // Use the first definition (existing one) - don't throw error, just continue
          continue;
        }
        // Schemas are equal, keep existing
      } else {
        // For schemas section: keep placeholder schemas as they may be referenced in paths
        // Placeholder schemas are valid OpenAPI and should be included
        sectionTarget[name] = schema;
      }
    }
  }
}

function deriveParameterKey(entry: unknown, context: string): string {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
    throw new Error(`Invalid parameter definition in ${context}`);
  }

  const obj = entry as AnyRecord;

  if (typeof obj.$ref === 'string') {
    return `ref:${obj.$ref}`;
  }

  if (typeof obj.name === 'string' && typeof obj.in === 'string') {
    return `${obj.in}:${obj.name}`;
  }

  throw new Error(`Invalid parameter definition in ${context}`);
}

function mergeNamedArray(
  target: unknown[],
  source: unknown[],
  context: string,
): unknown[] {
  if (!Array.isArray(source) || source.length === 0) {
    return Array.isArray(target) ? target : [];
  }

  const map = new Map<string, unknown>();

  if (Array.isArray(target)) {
    for (const item of target) {
      const key = deriveParameterKey(item, context);
      map.set(key, item);
    }
  }

  const result = Array.isArray(target) ? [...target] : [];

  for (const entry of source) {
    const key = deriveParameterKey(entry, context);
    if (map.has(key)) {
      const existing = map.get(key);
      if (!isDeepStrictEqual(existing, entry)) {
        throw new Error(`Parameter conflict for "${key}" in ${context}`);
      }
    } else {
      map.set(key, entry);
      result.push(entry);
    }
  }

  return result;
}

/**
 * Determine which service "owns" a path based on the path prefix
 */
function getPathOwnerService(path: string): string | null {
  const match = path.match(/^\/api\/([^\/]+)/);
  if (match) {
    return match[1];
  }
  return null;
}

/**
 * Check if a service context matches the path owner
 */
function serviceOwnsPath(context: string, path: string): boolean {
  const ownerService = getPathOwnerService(path);
  if (!ownerService) {
    return false;
  }
  // Extract service name from context (e.g., "./services/fin.openapi.yaml" -> "fin")
  const match = context.match(/services\/([^\/]+)\/openapi\.yaml/);
  if (match) {
    return match[1] === ownerService;
  }
  return false;
}

function mergePaths(target: AnyRecord, source: unknown, context: string): void {
  if (!source || !isPlainObject(source)) {
    return;
  }

  const sourceObj = source as AnyRecord;

  for (const [route, definition] of Object.entries(sourceObj)) {
    if (!target[route]) {
      target[route] = {};
    }

    const targetRoute = ensureObject(target[route], `${context}.paths.${route}`);
    const sourceRoute = ensureObject(definition, `${context}.paths.${route}`);

    for (const [key, value] of Object.entries(sourceRoute)) {
      if (key === 'parameters') {
        targetRoute.parameters = mergeNamedArray(
          targetRoute.parameters as unknown[],
          value as unknown[],
          `${context}.paths.${route}`,
        );
        continue;
      }

      if (targetRoute[key]) {
        if (!isDeepStrictEqual(targetRoute[key], value)) {
          // Check if this service owns the path - if so, prefer it
          if (serviceOwnsPath(context, route)) {
            console.log(
              `  Using path "${route}" ${key} from ${context} (service owns path)`,
            );
            targetRoute[key] = value;
            continue;
          }
          // Check if existing was from a service that owns the path
          // (We can't easily check this, so we'll throw an error for now)
          // In practice, paths should be in the correct service
          throw new Error(
            `Path conflict for "${route}" key "${key}" in ${context}. ` +
              `Path should be defined in the service that owns it (${getPathOwnerService(route) || 'unknown'}).`,
          );
        }
      } else {
        targetRoute[key] = value;
      }
    }
  }
}

function removeEmptyComponentSections(components: AnyRecord): void {
  for (const key of Object.keys(components)) {
    if (components[key] && isPlainObject(components[key])) {
      const section = components[key] as AnyRecord;
      if (Object.keys(section).length === 0) {
        delete components[key];
      }
    }
  }
}

// ========================================
// Service Discovery
// ========================================

function discoverServiceSpecs(): ServiceSpec[] {
  const result: ServiceSpec[] = [];

  if (!fs.existsSync(SERVICES_ROOT)) {
    throw new Error(`Services directory not found: ${SERVICES_ROOT}`);
  }

  const entries = fs.readdirSync(SERVICES_ROOT, { withFileTypes: true });

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const serviceName = entry.name;
    const specPath = path.join(SERVICES_ROOT, serviceName, 'openapi.yaml');
    if (!fs.existsSync(specPath)) {
      continue;
    }

    const relFromMaster = `./services/${serviceName}.openapi.yaml`;
    result.push({
      service: serviceName,
      absPath: specPath,
      relPath: relFromMaster,
    });
  }

  if (result.length === 0) {
    throw new Error(`No service OpenAPI specs found under ${SERVICES_ROOT}`);
  }

  // Sort for consistent ordering
  result.sort((a, b) => a.service.localeCompare(b.service));

  return result;
}

// Discover all OpenAPI files across the project (comprehensive)
function discoverAllServiceSpecs(): ServiceSpec[] {
  const result: ServiceSpec[] = [];

  // 1. Include services from contracts/services/
  if (fs.existsSync(SERVICES_ROOT)) {
    const entries = fs.readdirSync(SERVICES_ROOT, { withFileTypes: true });
    for (const entry of entries) {
      // New structure: files directly in contracts/services/ (e.g., dsh.openapi.yaml)
      if (entry.isFile() && entry.name.endsWith('.openapi.yaml')) {
        const serviceName = entry.name.replace('.openapi.yaml', '');
        const specPath = path.join(SERVICES_ROOT, entry.name);
        const relFromMaster = `./services/${entry.name}`;
        result.push({
          service: serviceName,
          absPath: specPath,
          relPath: relFromMaster,
        });
      }
      // Legacy structure: subdirectories (keep for backward compatibility)
      else if (entry.isDirectory()) {
        const serviceName = entry.name;
        const specPath = path.join(SERVICES_ROOT, serviceName, 'openapi.yaml');
        if (fs.existsSync(specPath)) {
          const relFromMaster = `./services/${serviceName}/openapi.yaml`;
          result.push({
            service: serviceName,
            absPath: specPath,
            relPath: relFromMaster,
          });
        }
      }
    }
  }

  // 2. Include all OpenAPI files from dashboards/
  if (fs.existsSync(DASHBOARDS_ROOT)) {
    const dashboardFiles = fs.readdirSync(DASHBOARDS_ROOT, { withFileTypes: true });

    // Direct files in dashboards/
    for (const entry of dashboardFiles) {
      if (!entry.isFile()) continue;
      const fileName = entry.name;
      if (!fileName.includes('OpenAPI') && !fileName.includes('openapi')) continue;

      const specPath = path.join(DASHBOARDS_ROOT, fileName);
      if (!fs.existsSync(specPath)) continue;

      // Extract service name from filename (e.g., HUB_APP_FIELD_OpenAPI.yaml -> APP-FIELD)
      const serviceName = fileName
        .replace('HUB_', '')
        .replace('_OpenAPI.yaml', '')
        .replace('_openapi.yaml', '')
        .replace('_', '-');

      const relFromMaster = `../dashboards/${fileName}`;
      result.push({
        service: serviceName,
        absPath: specPath,
        relPath: relFromMaster,
      });
    }

    // Files in subdirectories of dashboards/
    for (const entry of dashboardFiles) {
      if (!entry.isDirectory()) continue;
      const subDir = entry.name;
      const subDirPath = path.join(DASHBOARDS_ROOT, subDir);

      try {
        const subFiles = fs.readdirSync(subDirPath, { withFileTypes: true });
        for (const subEntry of subFiles) {
          if (!subEntry.isFile()) continue;
          const fileName = subEntry.name;
          if (!fileName.includes('OpenAPI') && !fileName.includes('openapi')) continue;

          const specPath = path.join(subDirPath, fileName);
          if (!fs.existsSync(specPath)) continue;

          const serviceName = `${subDir}-${fileName.replace('_OpenAPI.yaml', '').replace('_openapi.yaml', '').toLowerCase()}`;
          const relFromMaster = `../dashboards/${subDir}/${fileName}`;
          result.push({
            service: serviceName,
            absPath: specPath,
            relPath: relFromMaster,
          });
        }
      } catch (error) {
        console.warn(`Warning: Could not read subdirectory ${subDir}:`, error.message);
      }
    }
  }

  // 3. Include comprehensive files from draft/
  if (fs.existsSync(DRAFT_ROOT)) {
    const draftFiles = fs.readdirSync(DRAFT_ROOT, { withFileTypes: true });
    for (const entry of draftFiles) {
      if (!entry.isFile()) continue;
      const fileName = entry.name;
      if (!fileName.includes('openapi') && !fileName.includes('OpenAPI')) continue;

      const specPath = path.join(DRAFT_ROOT, fileName);
      if (!fs.existsSync(specPath)) continue;

      const serviceName = `draft-${fileName.replace('_complete.yaml', '').replace('_openapi.yaml', '')}`;
      const relFromMaster = `../draft/${fileName}`;
      result.push({
        service: serviceName,
        absPath: specPath,
        relPath: relFromMaster,
      });
    }
  }

  if (result.length === 0) {
    throw new Error(`No OpenAPI specs found in any location`);
  }

  // Sort for consistent ordering
  result.sort((a, b) => a.service.localeCompare(b.service));

  return result;
}

// ========================================
// Main Build Functions
// ========================================

function buildMasterOpenApi(): OpenAPIDoc {
  const specs = discoverServiceSpecs();
  return buildMasterOpenApiFromSpecs(specs);
}

function buildMasterOpenApiComprehensive(): OpenAPIDoc {
  const specs = discoverAllServiceSpecs();
  console.log(`Building comprehensive Master OpenAPI from ${specs.length} service specs:`);
  specs.forEach(spec => console.log(`  - ${spec.service}: ${spec.relPath}`));
  return buildMasterOpenApiFromSpecs(specs, true);
}

function buildMasterOpenApiFromSpecs(specs: ServiceSpec[], isComprehensive = false): OpenAPIDoc {
  const templateDoc = fs.existsSync(MASTER_TEMPLATE_PATH)
    ? readYaml(MASTER_TEMPLATE_PATH)
    : null;

  const aggregate = createBaseDocument(templateDoc);

  const serviceSpecs = specs; // Use the passed specs parameter
  const builtFrom: string[] = [];

  // Simple merge without complex logic
  for (const spec of serviceSpecs) {
    console.log(`Processing ${spec.service}...`);
    let doc: OpenAPIDoc;
    try {
      doc = readYaml(spec.absPath);

    if (!isPlainObject(doc.paths)) {
        console.warn(`⚠️  Skipping ${spec.service}: invalid or missing "paths" section`);
        continue;
      }
    } catch (error) {
      console.warn(`⚠️  Skipping ${spec.service}: ${error.message}`);
      continue;
    }

    // Simple path merge
    for (const [path, methods] of Object.entries(doc.paths)) {
      if (!aggregate.paths[path]) {
        aggregate.paths[path] = {};
      }

      for (const [method, operation] of Object.entries(methods)) {
        if (aggregate.paths[path][method]) {
          console.log(`WARNING: Method ${method} for path ${path} already exists, overwriting (from ${spec.service})`);
        }
        aggregate.paths[path][method] = operation;
      }
    }

    // Skip component and tag merge for now
    // if (doc.components) {
    //   for (const [section, items] of Object.entries(doc.components)) {
    //     if (!aggregate.components[section]) {
    //       aggregate.components[section] = {};
    //     }
    //     Object.assign(aggregate.components[section], items);
    //   }
    // }

    // if (doc.tags) {
    //   const existingTags = new Set((aggregate.tags as any[]).map(t => t.name));
    //   for (const tag of doc.tags) {
    //     if (!existingTags.has(tag.name)) {
    //       (aggregate.tags as any[]).push(tag);
    //       existingTags.add(tag.name);
    //     }
    //   }
    // }

    builtFrom.push(spec.relPath);
  }

  // Debug: check the subscription operation structure
  const subPath = aggregate.paths['/api/finance/subscriptions/{subscription_id}'];
  if (subPath?.get) {
    console.log('Subscription operation keys:', Object.keys(subPath.get));
    console.log('Parameters:', JSON.stringify(subPath.get.parameters, null, 2));
  }

  aggregate['x-built-from'] = builtFrom;
  aggregate['x-generated-at'] = new Date().toISOString();

  removeEmptyComponentSections(aggregate.components as AnyRecord);

  return aggregate;
}

// ========================================
// Main Entry Point
// ========================================

function main(): void {
  try {
    const outputPath = COMPREHENSIVE_MODE ? MASTER_COMPREHENSIVE_OUTPUT_PATH : MASTER_OUTPUT_PATH;
    const existingContent = fs.existsSync(outputPath)
      ? fs.readFileSync(outputPath, 'utf8')
      : null;
    const existingDoc = existingContent ? (parse(existingContent) as OpenAPIDoc) : null;

    const aggregate = COMPREHENSIVE_MODE ? buildMasterOpenApiComprehensive() : buildMasterOpenApi();

    // Debug: check if the object can be JSON serialized
    try {
      JSON.stringify(aggregate);
      console.log('✅ Object is JSON serializable');
    } catch (e) {
      console.error('❌ Object is not JSON serializable:', e.message);
      process.exit(1);
    }

    // Debug: check the subscription path specifically
    const subscriptionPath = aggregate.paths?.['/api/finance/subscriptions/{subscription_id}'];
    if (subscriptionPath?.get) {
      console.log('Subscription operation structure:');
      console.log('  Parameters count:', subscriptionPath.get.parameters?.length || 0);
      console.log('  Has responses:', !!subscriptionPath.get.responses);
      if (subscriptionPath.get.responses) {
        console.log('  Response keys:', Object.keys(subscriptionPath.get.responses));
      }
    }

    console.log('Attempting YAML stringify...');
    let output: string;
    try {
      output = stringify(aggregate);
      console.log('YAML stringify successful, output length:', output.length);
    } catch (e) {
      console.error('Stringify failed:', e.message);
      // Try to identify the problematic part
      console.log('Checking individual paths...');
      for (const [path, methods] of Object.entries(aggregate.paths)) {
        try {
          stringify({ [path]: methods });
        } catch (pathError) {
          console.error('Problematic path:', path);
          console.error('Path error:', pathError.message);
          break;
        }
      }
      throw e;
    }

    if (CHECK_MODE) {
      const modeName = COMPREHENSIVE_MODE ? 'comprehensive' : 'standard';
      if (!existingContent || existingContent.trim() !== output.trim()) {
        console.error(`Master OpenAPI document (${modeName}) is out of date. Run \`pnpm build:openapi${COMPREHENSIVE_MODE ? ' --comprehensive' : ''}\`.`);
        process.exit(1);
      }
      console.log(`Master OpenAPI document (${modeName}) is up to date.`);
      return;
    }

    // Ensure directory exists
    const outputDir = path.dirname(outputPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    fs.writeFileSync(outputPath, output, 'utf8');
    const modeName = COMPREHENSIVE_MODE ? 'comprehensive' : 'standard';
    console.log(`✅ Master OpenAPI document (${modeName}) rebuilt at ${outputPath}`);
    console.log(`   Title: ${MASTER_TITLE}`);
    console.log(`   Version: ${MASTER_VERSION}`);
    console.log(`   Services merged: ${aggregate['x-built-from']?.length || 0}`);
  } catch (error) {
    const err = error as Error;
    console.error('❌ Error building Master OpenAPI:', err.message);
    if (err.stack) {
      console.error(err.stack);
    }
    process.exit(1);
  }
}

main();

