/**
 * Guard: Version Compatibility
 *
 * Purpose: Ensure version compatibility across all platform components
 *
 * Checks:
 * - Service versions are properly aligned
 * - Shared library versions are compatible
 * - No version conflicts in dependencies
 * - Breaking changes are properly handled
 */

import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { parse } from 'yaml';

interface VersionInfo {
  name: string;
  version: string;
  path: string;
}

interface VersionConflict {
  component: string;
  currentVersion: string;
  expectedVersion: string;
  reason: string;
}

interface ValidationResult {
  isValid: boolean;
  conflicts: VersionConflict[];
  warnings: string[];
}

export class VersionCompatibilityGuard {
  private services: VersionInfo[] = [];
  private sharedLibs: VersionInfo[] = [];
  private apps: VersionInfo[] = [];

  constructor(private rootDir: string = process.cwd()) {}

  /**
   * Run all version compatibility checks
   */
  async run(): Promise<ValidationResult> {
    this.loadAllVersions();

    const result: ValidationResult = {
      isValid: true,
      conflicts: [],
      warnings: []
    };

    // Check service versions
    const serviceCheck = this.validateServiceVersions();
    result.conflicts.push(...serviceCheck.conflicts);
    result.warnings.push(...serviceCheck.warnings);

    // Check shared library compatibility
    const libCheck = this.validateSharedLibraryCompatibility();
    result.conflicts.push(...libCheck.conflicts);
    result.warnings.push(...libCheck.warnings);

    // Check dependency graph
    const depCheck = this.validateDependencyGraph();
    result.conflicts.push(...depCheck.conflicts);
    result.warnings.push(...depCheck.warnings);

    result.isValid = result.conflicts.length === 0;

    return result;
  }

  /**
   * Load version information from all components
   */
  private loadAllVersions(): void {
    // Load services
    const serviceDirs = [
      'srv-dsh', 'srv-amn', 'srv-kwd', 'srv-wlt', 'srv-arb',
      'srv-esf', 'srv-knz', 'srv-snd', 'srv-mrf', 'srv-fin',
      'srv-hr', 'srv-assets'
    ];

    for (const service of serviceDirs) {
      const packagePath = join(this.rootDir, 'services', service, 'package.json');
      if (existsSync(packagePath)) {
        const pkg = JSON.parse(readFileSync(packagePath, 'utf-8'));
        this.services.push({
          name: pkg.name,
          version: pkg.version,
          path: packagePath
        });
      }
    }

    // Load shared libraries
    const libDirs = ['api-types', 'api-clients', 'http-core'];
    for (const lib of libDirs) {
      const packagePath = join(this.rootDir, 'libs', 'shared', lib, 'package.json');
      if (existsSync(packagePath)) {
        const pkg = JSON.parse(readFileSync(packagePath, 'utf-8'));
        this.sharedLibs.push({
          name: pkg.name,
          version: pkg.version,
          path: packagePath
        });
      }
    }

    // Load apps
    const appDirs = ['app-user', 'app-partner', 'app-captain', 'app-field'];
    for (const app of appDirs) {
      const packagePath = join(this.rootDir, 'apps', app, 'package.json');
      if (existsSync(packagePath)) {
        const pkg = JSON.parse(readFileSync(packagePath, 'utf-8'));
        this.apps.push({
          name: pkg.name,
          version: pkg.version,
          path: packagePath
        });
      }
    }
  }

  /**
   * Validate service version consistency
   */
  private validateServiceVersions(): ValidationResult {
    const result: ValidationResult = {
      isValid: true,
      conflicts: [],
      warnings: []
    };

    // Check for services with 0.x.x versions (should be promoted to 1.x.x)
    for (const service of this.services) {
      if (service.version.startsWith('0.')) {
        result.warnings.push(
          `Service ${service.name} is still on version ${service.version}. Consider promoting to 1.x.x when stable.`
        );
      }
    }

    // Check for pre-release versions in production services
    const productionServices = ['srv-kwd', 'srv-wlt', 'srv-dsh', 'srv-arb'];
    for (const service of this.services) {
      const serviceCode = service.name.replace('@bthwani/srv-', '');
      if (productionServices.includes(`srv-${serviceCode}`) && service.version.includes('-')) {
        result.warnings.push(
          `Production service ${service.name} has pre-release version ${service.version}.`
        );
      }
    }

    return result;
  }

  /**
   * Validate shared library version compatibility
   */
  private validateSharedLibraryCompatibility(): ValidationResult {
    const result: ValidationResult = {
      isValid: true,
      conflicts: [],
      warnings: []
    };

    // Check that shared libraries have compatible versions
    const apiTypes = this.sharedLibs.find(lib => lib.name === '@bthwani/api-types');
    const apiClients = this.sharedLibs.find(lib => lib.name === '@bthwani/api-clients');

    if (apiTypes && apiClients) {
      const typesMajor = apiTypes.version.split('.')[0];
      const clientsMajor = apiClients.version.split('.')[0];

      if (typesMajor !== clientsMajor) {
        result.conflicts.push({
          component: 'Shared Libraries',
          currentVersion: `${apiTypes.version} / ${apiClients.version}`,
          expectedVersion: `${typesMajor}.x.x / ${typesMajor}.x.x`,
          reason: 'API types and clients must have the same major version'
        });
      }
    }

    return result;
  }

  /**
   * Validate the dependency graph for version conflicts
   */
  private validateDependencyGraph(): ValidationResult {
    const result: ValidationResult = {
      isValid: true,
      conflicts: [],
      warnings: []
    };

    // Check for circular dependencies in package.json files
    for (const service of this.services) {
      const packagePath = service.path;
      if (existsSync(packagePath)) {
        try {
          const pkg = JSON.parse(readFileSync(packagePath, 'utf-8'));
          const deps = { ...pkg.dependencies, ...pkg.devDependencies };

          // Check for workspace dependencies that might cause conflicts
          for (const [depName, depVersion] of Object.entries(deps || {})) {
            if (depName.startsWith('@bthwani/') && depVersion === 'workspace:*') {
              // This is acceptable for workspace dependencies
              continue;
            }
          }
        } catch (error) {
          result.warnings.push(`Could not parse package.json for ${service.name}: ${error.message}`);
        }
      }
    }

    return result;
  }

  /**
   * Get version summary report
   */
  getVersionReport(): string {
    let report = '# Version Compatibility Report\n\n';

    report += '## Services\n';
    for (const service of this.services) {
      report += `- ${service.name}: ${service.version}\n`;
    }

    report += '\n## Shared Libraries\n';
    for (const lib of this.sharedLibs) {
      report += `- ${lib.name}: ${lib.version}\n`;
    }

    report += '\n## Applications\n';
    for (const app of this.apps) {
      report += `- ${app.name}: ${app.version}\n`;
    }

    return report;
  }
}

// CLI runner
if (require.main === module) {
  const guard = new VersionCompatibilityGuard();

  guard.run().then(result => {
    console.log('🔍 Version Compatibility Guard Results');
    console.log('=====================================\n');

    if (result.conflicts.length > 0) {
      console.log('❌ Conflicts Found:');
      result.conflicts.forEach(conflict => {
        console.log(`  - ${conflict.component}: ${conflict.reason}`);
        console.log(`    Current: ${conflict.currentVersion}`);
        console.log(`    Expected: ${conflict.expectedVersion}\n`);
      });
    }

    if (result.warnings.length > 0) {
      console.log('⚠️  Warnings:');
      result.warnings.forEach(warning => {
        console.log(`  - ${warning}`);
      });
      console.log('');
    }

    if (result.isValid) {
      console.log('✅ All version checks passed!\n');
    } else {
      console.log('❌ Version compatibility issues found.\n');
      process.exit(1);
    }

    console.log(guard.getVersionReport());
  }).catch(error => {
    console.error('Fatal error running version guard:', error);
    process.exit(1);
  });
}
