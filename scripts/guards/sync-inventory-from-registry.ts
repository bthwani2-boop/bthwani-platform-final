#!/usr/bin/env tsx
/**
 * Sync GUARDS_INVENTORY.csv from GUARDS_REGISTRY.json
 *
 * This script adds missing guards from GUARDS_REGISTRY.json to GUARDS_INVENTORY.csv
 */

import * as fs from 'fs';
import * as path from 'path';

interface GuardRegistry {
  id: string;
  name: string;
  category?: string;
  priority?: string;
  status?: string;
  enabled?: boolean;
  autoActivate?: boolean;
  [key: string]: any;
}

interface GuardInventory {
  guard_id: string;
  name: string;
  category: string;
  priority: string;
  status: string;
  layer: string;
  scope: string;
  owner: string;
  decision_ref: string;
  auto_activate: string;
  critical: string;
  description: string;
}

/**
 * Read GUARDS_REGISTRY.json
 */
function readGuardsRegistry(): GuardRegistry[] {
  const registryPath = path.join(process.cwd(), 'registry', 'GUARDS_REGISTRY.json');

  if (!fs.existsSync(registryPath)) {
    console.error('GUARDS_REGISTRY.json not found');
    return [];
  }

  const content = fs.readFileSync(registryPath, 'utf-8');
  const data = JSON.parse(content);

  return data.guards || [];
}

/**
 * Read GUARDS_INVENTORY.csv
 */
function readGuardsInventory(): GuardInventory[] {
  const inventoryPath = path.join(process.cwd(), 'guards', 'GUARDS_INVENTORY.csv');

  if (!fs.existsSync(inventoryPath)) {
    console.error('GUARDS_INVENTORY.csv not found');
    return [];
  }

  const content = fs.readFileSync(inventoryPath, 'utf-8');
  const lines = content.split('\n').filter((line) => line.trim() && !line.startsWith('#'));
  const headers = lines[0]?.split(',').map((h) => h.trim()) || [];

  const guards: GuardInventory[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',');
    const guard: any = {};

    headers.forEach((header, index) => {
      guard[header] = values[index]?.trim() || '';
    });

    if (guard.guard_id) {
      guards.push(guard as GuardInventory);
    }
  }

  return guards;
}

/**
 * Write GUARDS_INVENTORY.csv
 */
function writeGuardsInventory(guards: GuardInventory[]): void {
  const inventoryPath = path.join(process.cwd(), 'guards', 'GUARDS_INVENTORY.csv');
  const headers = [
    'guard_id',
    'name',
    'category',
    'priority',
    'status',
    'layer',
    'scope',
    'owner',
    'decision_ref',
    'auto_activate',
    'critical',
    'description',
  ];

  const lines = [
    headers.join(','),
    ...guards.map((guard) =>
      [
        guard.guard_id,
        guard.name,
        guard.category,
        guard.priority,
        guard.status,
        guard.layer,
        guard.scope,
        guard.owner,
        guard.decision_ref,
        guard.auto_activate,
        guard.critical,
        guard.description,
      ].join(','),
    ),
  ];

  fs.writeFileSync(inventoryPath, lines.join('\n') + '\n', 'utf-8');
}

/**
 * Infer category from guard ID
 */
function inferCategory(guardId: string): string {
  if (guardId.includes('CHAT')) return 'Chat';
  if (
    guardId.includes('SEC') ||
    guardId.includes('AUTH') ||
    guardId.includes('RBAC') ||
    guardId.includes('ABAC')
  )
    return 'Security';
  if (guardId.includes('FIN') || guardId.includes('LEDGER') || guardId.includes('WALLET'))
    return 'Finance';
  if (
    guardId.includes('DSH') ||
    guardId.includes('AMN') ||
    guardId.includes('KNZ') ||
    guardId.includes('KWD') ||
    guardId.includes('SND') ||
    guardId.includes('MRF') ||
    guardId.includes('ESF') ||
    guardId.includes('ARB')
  )
    return 'Service';
  if (guardId.includes('DASH')) return 'Dashboard';
  if (guardId.includes('BUILD') || guardId.includes('CI') || guardId.includes('CD')) return 'CI/CD';
  if (guardId.includes('PRIVACY') || guardId.includes('DATA')) return 'Privacy';
  if (guardId.includes('PERF') || guardId.includes('QUALITY')) return 'Quality';
  if (guardId.includes('BAR')) return 'UI';
  return 'General';
}

/**
 * Infer layer from guard ID
 */
function inferLayer(guardId: string): string {
  if (guardId.includes('CI') || guardId.includes('CD') || guardId.includes('BUILD')) return 'ci';
  if (guardId.includes('OPENAPI')) return 'openapi';
  if (guardId.includes('SSOT')) return 'ssot';
  return 'runtime';
}

/**
 * Infer priority from guard ID
 */
function inferPriority(guardId: string, registryGuard: GuardRegistry): string {
  if (registryGuard.priority) {
    return registryGuard.priority;
  }
  if (
    guardId.includes('CRITICAL') ||
    guardId.includes('INVARIANTS') ||
    guardId.includes('AUTH') ||
    guardId.includes('SEC')
  ) {
    return 'Critical';
  }
  return 'High';
}

/**
 * Main sync function
 */
function syncInventoryFromRegistry(): void {
  console.log('🔄 Starting sync from GUARDS_REGISTRY.json to GUARDS_INVENTORY.csv...\n');

  const registry = readGuardsRegistry();
  const inventory = readGuardsInventory();

  const inventoryMap = new Map(inventory.map((g) => [g.guard_id, g]));
  const newGuards: GuardInventory[] = [];

  console.log(`📊 Registry: ${registry.length} guards`);
  console.log(`📊 Inventory: ${inventory.length} guards\n`);

  // Find missing guards
  for (const registryGuard of registry) {
    if (!inventoryMap.has(registryGuard.id)) {
      const newGuard: GuardInventory = {
        guard_id: registryGuard.id,
        name: registryGuard.name || registryGuard.id,
        category: registryGuard.category || inferCategory(registryGuard.id),
        priority: inferPriority(registryGuard.id, registryGuard),
        status: registryGuard.status || (registryGuard.enabled ? 'active' : 'pending'),
        layer: inferLayer(registryGuard.id),
        scope: 'all',
        owner: 'platform-team',
        decision_ref: '',
        auto_activate: registryGuard.autoActivate ? 'true' : 'false',
        critical: inferPriority(registryGuard.id, registryGuard) === 'Critical' ? 'true' : 'false',
        description: `Guard ${registryGuard.id} - ${registryGuard.name || 'No description'}`,
      };

      newGuards.push(newGuard);
    }
  }

  console.log(`✨ Found ${newGuards.length} missing guards\n`);

  if (newGuards.length === 0) {
    console.log('✅ No missing guards. Inventory is up to date!');
    return;
  }

  // Add new guards to inventory
  const updatedInventory = [...inventory, ...newGuards];

  // Sort by guard_id
  updatedInventory.sort((a, b) => a.guard_id.localeCompare(b.guard_id));

  // Write updated inventory
  writeGuardsInventory(updatedInventory);

  console.log(`✅ Added ${newGuards.length} guards to GUARDS_INVENTORY.csv`);
  console.log(`📊 Total guards in inventory: ${updatedInventory.length}\n`);

  console.log('📝 New guards added:');
  newGuards.slice(0, 10).forEach((guard) => {
    console.log(`   - ${guard.guard_id}: ${guard.name}`);
  });

  if (newGuards.length > 10) {
    console.log(`   ... and ${newGuards.length - 10} more`);
  }
}

// Run if called directly
if (require.main === module) {
  try {
    syncInventoryFromRegistry();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

export { syncInventoryFromRegistry };











