#!/usr/bin/env tsx
/**
 * Platform State Validation Guard
 * 
 * Purpose: Validate that PLATFORM_STATE.json contains accurate metrics
 * by comparing against actual source files.
 * 
 * This guard prevents:
 * - Inaccurate metrics in PLATFORM_STATE.json
 * - Outdated state information
 * - Conflicting numbers between state and sources
 * 
 * Usage:
 *   tsx guards/validate-platform-state.ts
 *   tsx guards/validate-platform-state.ts --fix  # Update state if mismatched
 */

import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'yaml';

interface PlatformState {
  version: string;
  checkpoint_id: string;
  last_updated: string;
  metrics: {
    total_operations_in_oas: number;
    total_traces: number;
    total_runtime_vars: number;
    total_screens: number;
    services_count: number;
  };
  sources: {
    [key: string]: {
      file: string;
      [key: string]: any;
    };
  };
}

interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  metrics: {
    [key: string]: {
      expected: number;
      actual: number;
      match: boolean;
    };
  };
}

const REPO_ROOT = process.cwd();
const STATE_FILE = path.join(REPO_ROOT, 'PLATFORM_STATE.json');

/**
 * Count lines in a CSV file (excluding header)
 */
function countCsvLines(filePath: string): number {
  const fullPath = path.join(REPO_ROOT, filePath);
  
  if (!fs.existsSync(fullPath)) {
    throw new Error(`File not found: ${filePath}`);
  }
  
  const content = fs.readFileSync(fullPath, 'utf-8');
  const lines = content.split('\n').filter(line => line.trim().length > 0);
  
  // Subtract 1 for header
  return Math.max(0, lines.length - 1);
}

/**
 * Count operationId occurrences in OpenAPI YAML
 */
function countOpenApiOperations(filePath: string): number {
  const fullPath = path.join(REPO_ROOT, filePath);
  
  if (!fs.existsSync(fullPath)) {
    throw new Error(`File not found: ${filePath}`);
  }
  
  const content = fs.readFileSync(fullPath, 'utf-8');
  const matches = content.match(/^\s+operationId:/gm);
  
  return matches ? matches.length : 0;
}

/**
 * Count services in SSOT_INDEX.json
 */
function countServices(): number {
  const ssotPath = path.join(REPO_ROOT, 'registry/SSOT_INDEX.json');
  
  if (!fs.existsSync(ssotPath)) {
    throw new Error('SSOT_INDEX.json not found');
  }
  
  const content = fs.readFileSync(ssotPath, 'utf-8');
  const ssot = JSON.parse(content);
  
  return ssot.services ? ssot.services.length : 0;
}

/**
 * Validate platform state against source files
 */
function validatePlatformState(): ValidationResult {
  const result: ValidationResult = {
    valid: true,
    errors: [],
    warnings: [],
    metrics: {},
  };
  
  // Check if state file exists
  if (!fs.existsSync(STATE_FILE)) {
    result.valid = false;
    result.errors.push('PLATFORM_STATE.json does not exist');
    return result;
  }
  
  // Load state
  const stateContent = fs.readFileSync(STATE_FILE, 'utf-8');
  const state: PlatformState = JSON.parse(stateContent);
  
  // Validate OpenAPI operations
  try {
    const actualOps = countOpenApiOperations(state.sources.openapi.file);
    const expectedOps = state.metrics.total_operations_in_oas;
    
    result.metrics['openapi_operations'] = {
      expected: expectedOps,
      actual: actualOps,
      match: actualOps === expectedOps,
    };
    
    if (actualOps !== expectedOps) {
      result.valid = false;
      result.errors.push(
        `OpenAPI operations mismatch: expected ${expectedOps}, found ${actualOps}`
      );
    }
  } catch (error) {
    result.valid = false;
    result.errors.push(`Error counting OpenAPI operations: ${error.message}`);
  }
  
  // Validate traces
  try {
    const actualTraces = countCsvLines(state.sources.traces.file);
    const expectedTraces = state.metrics.total_traces;
    
    result.metrics['traces'] = {
      expected: expectedTraces,
      actual: actualTraces,
      match: actualTraces === expectedTraces,
    };
    
    if (actualTraces !== expectedTraces) {
      result.valid = false;
      result.errors.push(
        `Traces count mismatch: expected ${expectedTraces}, found ${actualTraces}`
      );
    }
  } catch (error) {
    result.valid = false;
    result.errors.push(`Error counting traces: ${error.message}`);
  }
  
  // Validate runtime vars
  try {
    const actualVars = countCsvLines(state.sources.runtime_vars.file);
    const expectedVars = state.metrics.total_runtime_vars;
    
    result.metrics['runtime_vars'] = {
      expected: expectedVars,
      actual: actualVars,
      match: actualVars === expectedVars,
    };
    
    if (actualVars !== expectedVars) {
      result.valid = false;
      result.errors.push(
        `Runtime vars count mismatch: expected ${expectedVars}, found ${actualVars}`
      );
    }
  } catch (error) {
    result.valid = false;
    result.errors.push(`Error counting runtime vars: ${error.message}`);
  }
  
  // Validate screens
  try {
    const actualScreens = countCsvLines(state.sources.screens.file);
    const expectedScreens = state.metrics.total_screens;
    
    result.metrics['screens'] = {
      expected: expectedScreens,
      actual: actualScreens,
      match: actualScreens === expectedScreens,
    };
    
    if (actualScreens !== expectedScreens) {
      result.valid = false;
      result.errors.push(
        `Screens count mismatch: expected ${expectedScreens}, found ${actualScreens}`
      );
    }
  } catch (error) {
    result.valid = false;
    result.errors.push(`Error counting screens: ${error.message}`);
  }
  
  // Validate services count
  try {
    const actualServices = countServices();
    const expectedServices = state.metrics.services_count;
    
    result.metrics['services'] = {
      expected: expectedServices,
      actual: actualServices,
      match: actualServices === expectedServices,
    };
    
    if (actualServices !== expectedServices) {
      result.valid = false;
      result.errors.push(
        `Services count mismatch: expected ${expectedServices}, found ${actualServices}`
      );
    }
  } catch (error) {
    result.valid = false;
    result.errors.push(`Error counting services: ${error.message}`);
  }
  
  // Check if state is outdated (older than 7 days)
  const lastUpdated = new Date(state.last_updated);
  const now = new Date();
  const daysSinceUpdate = (now.getTime() - lastUpdated.getTime()) / (1000 * 60 * 60 * 24);
  
  if (daysSinceUpdate > 7) {
    result.warnings.push(
      `Platform state is ${Math.floor(daysSinceUpdate)} days old. Consider updating.`
    );
  }
  
  return result;
}

/**
 * Update PLATFORM_STATE.json with actual values
 */
function updatePlatformState(result: ValidationResult): void {
  const stateContent = fs.readFileSync(STATE_FILE, 'utf-8');
  const state: PlatformState = JSON.parse(stateContent);
  
  // Update metrics with actual values
  if (result.metrics['openapi_operations']) {
    state.metrics.total_operations_in_oas = result.metrics['openapi_operations'].actual;
  }
  if (result.metrics['traces']) {
    state.metrics.total_traces = result.metrics['traces'].actual;
  }
  if (result.metrics['runtime_vars']) {
    state.metrics.total_runtime_vars = result.metrics['runtime_vars'].actual;
  }
  if (result.metrics['screens']) {
    state.metrics.total_screens = result.metrics['screens'].actual;
  }
  if (result.metrics['services']) {
    state.metrics.services_count = result.metrics['services'].actual;
  }
  
  // Update timestamp
  state.last_updated = new Date().toISOString();
  
  // Update verification in sources
  const now = new Date().toISOString();
  Object.keys(state.sources).forEach(key => {
    state.sources[key].last_verified = now;
    state.sources[key].status = 'VERIFIED';
  });
  
  // Write updated state
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf-8');
  
  console.log('✅ PLATFORM_STATE.json updated successfully');
}

/**
 * Main execution
 */
function main(): void {
  const args = process.argv.slice(2);
  const fixMode = args.includes('--fix');
  
  console.log('🔍 Validating Platform State...\n');
  
  const result = validatePlatformState();
  
  // Print metrics
  console.log('📊 Metrics Validation:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  
  Object.entries(result.metrics).forEach(([key, data]) => {
    const icon = data.match ? '✅' : '❌';
    console.log(`${icon} ${key}:`);
    console.log(`   Expected: ${data.expected}`);
    console.log(`   Actual:   ${data.actual}`);
    console.log(`   Match:    ${data.match ? 'YES' : 'NO'}\n`);
  });
  
  // Print errors
  if (result.errors.length > 0) {
    console.log('❌ Errors:');
    result.errors.forEach(error => console.log(`   - ${error}`));
    console.log('');
  }
  
  // Print warnings
  if (result.warnings.length > 0) {
    console.log('⚠️  Warnings:');
    result.warnings.forEach(warning => console.log(`   - ${warning}`));
    console.log('');
  }
  
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  
  // Final result
  if (result.valid) {
    console.log('✅ Platform state is VALID\n');
    process.exit(0);
  } else {
    console.log('❌ Platform state is INVALID\n');
    
    if (fixMode) {
      console.log('🔧 Fixing platform state...\n');
      updatePlatformState(result);
      console.log('✅ Platform state fixed successfully\n');
      process.exit(0);
    } else {
      console.log('💡 Run with --fix to update PLATFORM_STATE.json\n');
      process.exit(1);
    }
  }
}

// Run if executed directly
if (require.main === module) {
  main();
}

export { validatePlatformState, updatePlatformState };

