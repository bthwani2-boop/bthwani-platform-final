#!/usr/bin/env tsx
/**
 * Build the Master OpenAPI contract by merging all per-service specifications.
 *
 * - Reads:  oas/services/*/openapi.yaml
 * - Writes: oas/Master_OpenAPI.yaml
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
const OAS_ROOT = path.join(PROJECT_ROOT, 'oas');
const SERVICES_ROOT = path.join(OAS_ROOT, 'services');

// مخرجات الـ Master الجديدة
const MASTER_OUTPUT_PATH = path.join(OAS_ROOT, 'Master_OpenAPI.yaml');

// Template اختياري (لأخذ info/servers/contact منه إذا موجود)
const MASTER_TEMPLATE_PATH = path.join(OAS_ROOT, 'master', 'Master_OpenAPI.yaml');

// يمكن تغيير العنوان والإصدار من هنا أو عبر ENV
const MASTER_TITLE = process.env.MASTER_OAS_TITLE ?? 'BThwani Platform APIs';
const MASTER_VERSION = process.env.MASTER_OAS_VERSION ?? '1.0.0';

const CHECK_MODE = process.argv.includes('--check');

// ========================================
// Helper Types
// ========================================

type AnyRecord = Record<string, unknown>;

interface OpenAPIDoc extends AnyRecord {
  openapi?: string;
  info?: AnyRecord;
  servers?: AnyRecord[];
  tags?: AnyRecord[];
  paths?: Record<string, AnyRecord>;
  components?: Record<string, AnyRecord>;
}

// ========================================
// Helper Functions
// ========================================

function isPlainObject(value: unknown): value is AnyRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readYaml(filePath: string): OpenAPIDoc {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const doc = parse(raw);
    if (!isPlainObject(doc)) {
      throw new Error(`YAML at ${filePath} is not a plain object`);
    }
    return doc as OpenAPIDoc;
  } catch (err: any) {
    throw new Error(`Failed to read YAML file at ${filePath}: ${err.message}`);
  }
}

function cloneDeep<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

function deriveParameterKey(entry: any, context: string): string {
  if (!isPlainObject(entry)) {
    throw new Error(`Invalid parameter definition in ${context}`);
  }

  if (typeof entry.$ref === 'string') {
    return `ref:${entry.$ref}`;
  }

  if (typeof entry.name === 'string' && typeof entry.in === 'string') {
    return `${entry.in}:${entry.name}`;
  }

  throw new Error(`Invalid parameter definition in ${context}`);
}

function mergeParameters(
  targetParams: any[] | undefined,
  sourceParams: any[] | undefined,
  context: string,
): any[] | undefined {
  if (!Array.isArray(sourceParams) || sourceParams.length === 0) {
    return targetParams;
  }

  const result: any[] = [];
  const map = new Map<string, any>();

  if (Array.isArray(targetParams)) {
    for (const entry of targetParams) {
      if (!entry) continue;
      const key = deriveParameterKey(entry, context);
      map.set(key, entry);
      result.push(entry);
    }
  }

  for (const entry of sourceParams) {
    if (!entry) continue;
    const key = deriveParameterKey(entry, context);

    if (map.has(key)) {
      const existing = map.get(key);
      if (!isDeepStrictEqual(existing, entry)) {
        throw new Error(`Parameter conflict for "${key}" in ${context}`);
      }
      continue;
    }

    map.set(key, entry);
    result.push(entry);
  }

  return result;
}

function mergeTags(target: AnyRecord[], source: AnyRecord[] | undefined, context: string): void {
  if (!Array.isArray(source) || source.length === 0) {
    return;
  }

  const map = new Map<string, AnyRecord>();
  for (const tag of target) {
    if (!isPlainObject(tag) || typeof tag.name !== 'string') continue;
    map.set(tag.name, tag);
  }

  for (const tag of source) {
    if (!isPlainObject(tag) || typeof tag.name !== 'string') {
      throw new Error(`Invalid tag definition in ${context}`);
    }
    const name = tag.name as string;

    if (map.has(name)) {
      const existing = map.get(name)!;
      if (!isDeepStrictEqual(existing, tag)) {
        throw new Error(`Tag conflict detected for "${name}" in ${context}`);
      }
      continue;
    }

    map.set(name, tag);
    target.push(tag);
  }
}

function mergeComponents(
  target: Record<string, AnyRecord>,
  source: Record<string, AnyRecord> | undefined,
  context: string,
): void {
  if (!source) return;

  for (const [sectionName, sectionValue] of Object.entries(source)) {
    if (!isPlainObject(sectionValue)) {
      throw new Error(`Invalid components section "${sectionName}" in ${context}`);
    }

    if (!isPlainObject(target[sectionName])) {
      target[sectionName] = {};
    }

    const targetSection = target[sectionName] as Record<string, unknown>;
    const sourceSection = sectionValue as Record<string, unknown>;

    for (const [name, schema] of Object.entries(sourceSection)) {
      if (name in targetSection) {
        const existing = targetSection[name];
        if (!isDeepStrictEqual(existing, schema)) {
          throw new Error(
            `Component conflict for "${sectionName}.${name}" between master and ${context}`,
          );
        }
      } else {
        targetSection[name] = cloneDeep(schema);
      }
    }
  }
}

function mergePaths(
  target: Record<string, AnyRecord>,
  source: Record<string, AnyRecord> | undefined,
  context: string,
): void {
  if (!source) return;

  for (const [pathKey, pathItem] of Object.entries(source)) {
    if (!isPlainObject(pathItem)) {
      throw new Error(`Invalid path item for "${pathKey}" in ${context}`);
    }

    if (!isPlainObject(target[pathKey])) {
      target[pathKey] = cloneDeep(pathItem);
      continue;
    }

    const existingPathItem = target[pathKey] as AnyRecord;
    const incomingPathItem = pathItem as AnyRecord;

    // دمج parameters على مستوى الـ path
    existingPathItem.parameters = mergeParameters(
      Array.isArray(existingPathItem.parameters) ? existingPathItem.parameters : undefined,
      Array.isArray(incomingPathItem.parameters) ? incomingPathItem.parameters : undefined,
      `${context} ${pathKey}`,
    );

    const HTTP_METHODS = [
      'get',
      'post',
      'put',
      'patch',
      'delete',
      'options',
      'head',
      'trace',
    ];

    for (const [key, value] of Object.entries(incomingPathItem)) {
      if (key === 'parameters') continue;

      if (!HTTP_METHODS.includes(key)) {
        // مفاتيح إضافية على مستوى الـ path (summary, description, servers...)
        if (key in existingPathItem) {
          const existingValue = existingPathItem[key];
          if (!isDeepStrictEqual(existingValue, value)) {
            throw new Error(
              `Path-level field conflict for "${pathKey}.${key}" between master and ${context}`,
            );
          }
        } else {
          existingPathItem[key] = cloneDeep(value);
        }
        continue;
      }

      // HTTP Operation
      if (!(key in existingPathItem)) {
        existingPathItem[key] = cloneDeep(value);
        continue;
      }

      const existingOp = existingPathItem[key];
      if (!isDeepStrictEqual(existingOp, value)) {
        throw new Error(
          `Operation conflict for "${key.toUpperCase()} ${pathKey}" between master and ${context}`,
        );
      }
    }
  }
}

function sortPaths(paths: Record<string, AnyRecord>): Record<string, AnyRecord> {
  const sorted: Record<string, AnyRecord> = {};
  for (const key of Object.keys(paths).sort()) {
    sorted[key] = paths[key];
  }
  return sorted;
}

function sortComponents(components: Record<string, AnyRecord>): Record<string, AnyRecord> {
  const sortedSections: Record<string, AnyRecord> = {};
  for (const sectionName of Object.keys(components).sort()) {
    const section = components[sectionName];
    if (!isPlainObject(section)) {
      sortedSections[sectionName] = section;
      continue;
    }
    const sortedSection: Record<string, unknown> = {};
    for (const key of Object.keys(section).sort()) {
      sortedSection[key] = (section as AnyRecord)[key];
    }
    sortedSections[sectionName] = sortedSection;
  }
  return sortedSections;
}

function sortTags(tags: AnyRecord[]): AnyRecord[] {
  return [...tags].sort((a, b) => {
    const nameA = typeof a.name === 'string' ? a.name : '';
    const nameB = typeof b.name === 'string' ? b.name : '';
    return nameA.localeCompare(nameB);
  });
}

function createBaseDocument(template?: OpenAPIDoc | null): OpenAPIDoc {
  const base: OpenAPIDoc = {};

  base.openapi = template?.openapi ?? '3.0.3';

  const templateInfo = isPlainObject(template?.info) ? (template!.info as AnyRecord) : {};
  base.info = {
    ...templateInfo,
    title: MASTER_TITLE,
    version: MASTER_VERSION,
  };

  // servers
  if (Array.isArray(template?.servers) && template.servers.length > 0) {
    base.servers = cloneDeep(template.servers);
  } else {
    base.servers = [
      { url: 'https://api-dev.bthwani.com', description: 'Dev' },
      { url: 'https://api-stage.bthwani.com', description: 'Stage' },
      { url: 'https://api.bthwani.com', description: 'Prod' },
    ];
  }

  if (template?.externalDocs) {
    base.externalDocs = cloneDeep(template.externalDocs);
  }

  if (template?.security) {
    base.security = cloneDeep(template.security);
  }

  base.tags = Array.isArray(template?.tags) ? cloneDeep(template!.tags) : [];
  base.paths = {};
  base.components = {};
  base['x-built-from'] = [];

  return base;
}

// ========================================
// Main Build Logic
// ========================================

function discoverServiceSpecs(): { service: string; absPath: string; relPath: string }[] {
  if (!fs.existsSync(SERVICES_ROOT)) {
    throw new Error(`Services root not found at ${SERVICES_ROOT}`);
  }

  const entries = fs.readdirSync(SERVICES_ROOT, { withFileTypes: true });
  const result: { service: string; absPath: string; relPath: string }[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const serviceName = entry.name;
    const specPath = path.join(SERVICES_ROOT, serviceName, 'openapi.yaml');
    if (!fs.existsSync(specPath)) {
      // يمكن لاحقًا تحويل هذا إلى خطأ إن أردت إلزام كل خدمة بملف OpenAPI
      continue;
    }

    const relFromMaster = `./services/${serviceName}/openapi.yaml`;
    result.push({
      service: serviceName,
      absPath: specPath,
      relPath: relFromMaster,
    });
  }

  if (result.length === 0) {
    throw new Error(`No service OpenAPI specs found under ${SERVICES_ROOT}`);
  }

  // ترتيب ثابت
  result.sort((a, b) => a.service.localeCompare(b.service));

  return result;
}

function buildMasterOpenApi(): string {
  const templateDoc = fs.existsSync(MASTER_TEMPLATE_PATH)
    ? readYaml(MASTER_TEMPLATE_PATH)
    : null;

  const aggregate = createBaseDocument(templateDoc);

  const serviceSpecs = discoverServiceSpecs();
  const builtFrom: string[] = [];

  for (const spec of serviceSpecs) {
    const doc = readYaml(spec.absPath);

    if (!isPlainObject(doc.paths)) {
      throw new Error(`Service ${spec.service} has invalid or missing "paths" section`);
    }

    mergeTags(aggregate.tags as AnyRecord[], doc.tags, spec.relPath);
    mergePaths(aggregate.paths as Record<string, AnyRecord>, doc.paths!, spec.relPath);

    if (doc.components) {
      mergeComponents(
        aggregate.components as Record<string, AnyRecord>,
        doc.components as Record<string, AnyRecord>,
        spec.relPath,
      );
    }

    builtFrom.push(spec.relPath);
  }

  // تحديث x-built-from
  aggregate['x-built-from'] = builtFrom.sort();

  // ترتيب لضمان ثبات الـ diff في Git
  aggregate.tags = sortTags(aggregate.tags as AnyRecord[]);
  aggregate.paths = sortPaths(aggregate.paths as Record<string, AnyRecord>);
  aggregate.components = sortComponents(aggregate.components as Record<string, AnyRecord>);

  const yamlOutput = stringify(aggregate, {});

  return yamlOutput;
}

// ========================================
// CLI Entrypoint
// ========================================

function main(): void {
  try {
    const output = buildMasterOpenApi();

    if (CHECK_MODE) {
      if (!fs.existsSync(MASTER_OUTPUT_PATH)) {
        console.error(
          `Master OpenAPI not found at ${MASTER_OUTPUT_PATH} (CHECK mode). Expected file to exist.`,
        );
        process.exit(1);
      }

      const current = fs.readFileSync(MASTER_OUTPUT_PATH, 'utf8');

      if (current.trim() !== output.trim()) {
        console.error(
          'Master OpenAPI document is out of date. Run "pnpm tsx scripts/build-master-openapi.ts" to rebuild.',
        );
        process.exit(1);
      }

      console.log('Master OpenAPI document is up to date.');
      return;
    }

    fs.writeFileSync(MASTER_OUTPUT_PATH, output, 'utf8');
    console.log(`Master OpenAPI document rebuilt at ${MASTER_OUTPUT_PATH}`);
  } catch (err: any) {
    console.error(`[build-master-openapi] ERROR: ${err.message}`);
    process.exit(1);
  }
}

main();
