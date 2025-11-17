# التشغيل التلقائي للحراس (Guards Auto-Activation)

**تاريخ الإنشاء:** 2025-01-XX  
**الحالة:** توثيق شامل للتشغيل التلقائي  
**النطاق:** جميع الآليات للتشغيل التلقائي

---

## 📋 نظرة عامة

نعم، يمكن جعل الحراس تعمل تلقائياً! هناك **3 مستويات للتشغيل التلقائي**:

1. ✅ **مستوى 1: Global Guards** - تعمل تلقائياً حالياً
2. ⏳ **مستوى 2: Auto-Discovery** - اكتشاف تلقائي للحراس
3. ⏳ **مستوى 3: Auto-Registration** - تسجيل تلقائي من Registry

---

## 1. المستوى 1: Global Guards (مفعل حالياً) ✅

### 1.1 كيف تعمل تلقائياً

الحراس المسجلة في `APP_GUARD` تعمل تلقائياً على **جميع Routes** بدون أي تدخل يدوي.

**الملف:** `src/core/core.module.ts`

```typescript
@Global()
@Module({
  providers: [
    {
      provide: APP_GUARD,
      useClass: IdempotencyGuard,  // ✅ يعمل تلقائياً
    },
    {
      provide: APP_GUARD,
      useClass: RbacGuard,  // ✅ يعمل تلقائياً
    },
    // ...
  ],
})
export class CoreModule {}
```

### 1.2 الحراس التي تعمل تلقائياً حالياً

| الحارس | التفعيل | التغطية |
|--------|---------|---------|
| **G-IDEMPOTENCY** | ✅ تلقائي | جميع Routes |
| **G-RBAC** | ✅ تلقائي | جميع Routes |
| **G-STEPUP-GUARD** | ✅ تلقائي | جميع Routes |
| **G-JWT-AUTH** | ✅ تلقائي | جميع Routes |
| **G-RATE-LIMIT** | ✅ تلقائي | جميع Routes |

### 1.3 الاستثناءات

يمكن استثناء Routes من Global Guards:

```typescript
// Public decorator
export const Public = () => SetMetadata('isPublic', true);

// Usage
@Get('public')
@Public()  // ✅ مستثنى من Global Guards
async publicEndpoint() {
  // No guards applied
}
```

---

## 2. المستوى 2: Auto-Discovery (مخطط) ⏳

### 2.1 الآلية

اكتشاف تلقائي للحراس من المجلدات وتفعيلها تلقائياً.

**الملف:** `src/core/guards/guards-discovery.service.ts` (مخطط)

```typescript
import { Injectable, Type } from '@nestjs/common';
import { readdirSync } from 'fs';
import { join } from 'path';

@Injectable()
export class GuardsDiscoveryService {
  private guardsPath = join(__dirname, '../guards');

  /**
   * اكتشاف جميع الحراس تلقائياً
   */
  async discoverGuards(): Promise<Type<CanActivate>[]> {
    const guards: Type<CanActivate>[] = [];

    // Scan guards directory
    const files = readdirSync(this.guardsPath, { recursive: true });
    
    for (const file of files) {
      if (file.endsWith('.guard.ts') || file.endsWith('.guard.js')) {
        const guardModule = await import(join(this.guardsPath, file));
        
        // Find guard class (ends with 'Guard')
        const guardClass = Object.values(guardModule).find(
          (exported: any) =>
            exported?.prototype?.canActivate &&
            exported.name.endsWith('Guard')
        ) as Type<CanActivate>;

        if (guardClass) {
          guards.push(guardClass);
        }
      }
    }

    return guards;
  }

  /**
   * تسجيل الحراس المكتشفة تلقائياً
   */
  async registerDiscoveredGuards(): Promise<void> {
    const guards = await this.discoverGuards();
    
    // Filter guards that should be auto-activated
    const autoGuards = guards.filter(guard => {
      const metadata = Reflect.getMetadata('autoActivate', guard);
      return metadata === true;
    });

    return autoGuards;
  }
}
```

### 2.2 استخدام Metadata للتفعيل التلقائي

```typescript
// decorator للتفعيل التلقائي
export const AutoActivate = () => SetMetadata('autoActivate', true);

// Usage في Guard
@AutoActivate()  // ✅ سيتم تفعيله تلقائياً
@Injectable()
export class DashIaGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    // ...
  }
}
```

### 2.3 التكامل مع CoreModule

```typescript
// src/core/core.module.ts (مخطط)
@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    GuardsDiscoveryService,
    {
      provide: APP_GUARD,
      useFactory: async (discovery: GuardsDiscoveryService) => {
        // اكتشاف تلقائي للحراس
        const autoGuards = await discovery.registerDiscoveredGuards();
        
        // تسجيل تلقائي
        return autoGuards.map(guard => ({
          provide: APP_GUARD,
          useClass: guard,
        }));
      },
      inject: [GuardsDiscoveryService],
    },
  ],
})
export class CoreModule {}
```

---

## 3. المستوى 3: Auto-Registration من Registry (مخطط) ⏳

### 3.1 الآلية

تسجيل تلقائي للحراس من `GUARDS_REGISTRY.json` بناءً على الإعدادات.

**الملف:** `registry/GUARDS_REGISTRY.json` (مخطط)

```json
{
  "guards": [
    {
      "id": "G-DASH-IA",
      "name": "Dashboard Information Architecture",
      "autoActivate": true,  // ✅ تفعيل تلقائي
      "environments": ["production", "staging"],
      "services": ["*"],
      "implementation": {
        "type": "runtime",
        "file": "src/core/guards/dashboard/dash-ia.guard.ts",
        "class": "DashIaGuard"
      }
    },
    {
      "id": "G-DASH-GRID",
      "name": "Dashboard Grid System",
      "autoActivate": true,  // ✅ تفعيل تلقائي
      "environments": ["production"],
      "services": ["dashboards/*"],
      "implementation": {
        "type": "runtime",
        "file": "src/core/guards/dashboard/dash-grid.guard.ts",
        "class": "DashGridGuard"
      }
    }
  ]
}
```

### 3.2 Guards Registry Service

**الملف:** `src/core/guards/guards-registry.service.ts` (مخطط)

```typescript
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';

interface GuardDefinition {
  id: string;
  name: string;
  autoActivate: boolean;
  environments: string[];
  services: string[];
  implementation: {
    type: string;
    file: string;
    class: string;
  };
}

@Injectable()
export class GuardsRegistryService {
  private registryPath = path.join(process.cwd(), 'registry', 'GUARDS_REGISTRY.json');
  private guards: GuardDefinition[] = [];

  constructor(private config: ConfigService) {
    this.loadRegistry();
  }

  /**
   * تحميل Registry
   */
  private loadRegistry(): void {
    if (fs.existsSync(this.registryPath)) {
      const content = fs.readFileSync(this.registryPath, 'utf-8');
      const registry = JSON.parse(content);
      this.guards = registry.guards || [];
    }
  }

  /**
   * الحصول على الحراس المفعّلة تلقائياً
   */
  getAutoActivateGuards(): GuardDefinition[] {
    const currentEnv = this.config.get<string>('NODE_ENV', 'development');
    const currentService = this.config.get<string>('SERVICE_NAME', '*');

    return this.guards.filter(guard => {
      // Check autoActivate flag
      if (!guard.autoActivate) {
        return false;
      }

      // Check environment
      if (!guard.environments.includes(currentEnv) && !guard.environments.includes('*')) {
        return false;
      }

      // Check service
      if (!guard.services.includes(currentService) && !guard.services.includes('*')) {
        return false;
      }

      return true;
    });
  }

  /**
   * تحميل Guard Class تلقائياً
   */
  async loadGuardClass(guard: GuardDefinition): Promise<Type<CanActivate>> {
    const guardPath = path.join(process.cwd(), guard.implementation.file);
    
    // Dynamic import
    const guardModule = await import(guardPath);
    const guardClass = guardModule[guard.implementation.class];

    if (!guardClass) {
      throw new Error(`Guard class ${guard.implementation.class} not found in ${guardPath}`);
    }

    return guardClass;
  }

  /**
   * تسجيل جميع الحراس المفعّلة تلقائياً
   */
  async registerAutoGuards(): Promise<Type<CanActivate>[]> {
    const autoGuards = this.getAutoActivateGuards();
    const guardClasses: Type<CanActivate>[] = [];

    for (const guard of autoGuards) {
      try {
        const guardClass = await this.loadGuardClass(guard);
        guardClasses.push(guardClass);
      } catch (error) {
        console.error(`Failed to load guard ${guard.id}:`, error);
      }
    }

    return guardClasses;
  }
}
```

### 3.3 التكامل مع CoreModule

```typescript
// src/core/core.module.ts (مخطط)
@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    GuardsRegistryService,
    {
      provide: 'AUTO_GUARDS',
      useFactory: async (registry: GuardsRegistryService) => {
        return await registry.registerAutoGuards();
      },
      inject: [GuardsRegistryService],
    },
    // Dynamic APP_GUARD providers
    ...(await createAutoGuardProviders()),
  ],
})
export class CoreModule {}

async function createAutoGuardProviders() {
  const registry = new GuardsRegistryService(new ConfigService());
  const autoGuards = await registry.registerAutoGuards();
  
  return autoGuards.map(guard => ({
    provide: APP_GUARD,
    useClass: guard,
  }));
}
```

---

## 4. آلية التفعيل التلقائي المتقدمة

### 4.1 Guards Profile System

**الملف:** `registry/GUARDS_PROFILES.json` (مخطط)

```json
{
  "profiles": [
    {
      "id": "profile-production",
      "environment": "production",
      "autoActivate": true,  // ✅ تفعيل تلقائي للبروفايل
      "guards": [
        "G-DASH-IA",
        "G-DASH-GRID",
        "G-DASH-PERF",
        "G-BAR-A11Y"
      ]
    },
    {
      "id": "profile-staging",
      "environment": "staging",
      "autoActivate": true,
      "guards": [
        "G-DASH-IA",
        "G-DASH-GRID"
      ]
    },
    {
      "id": "profile-development",
      "environment": "development",
      "autoActivate": false,  // ❌ لا تفعيل تلقائي في التطوير
      "guards": []
    }
  ]
}
```

### 4.2 Guards Profile Service

**الملف:** `src/core/guards/guards-profile.service.ts` (مخطط)

```typescript
@Injectable()
export class GuardsProfileService {
  constructor(
    private config: ConfigService,
    private registry: GuardsRegistryService,
  ) {}

  /**
   * الحصول على البروفايل النشط
   */
  getActiveProfile(): string {
    const env = this.config.get<string>('NODE_ENV', 'development');
    return `profile-${env}`;
  }

  /**
   * الحصول على الحراس من البروفايل النشط
   */
  async getProfileGuards(): Promise<Type<CanActivate>[]> {
    const profileId = this.getActiveProfile();
    const profiles = await this.loadProfiles();
    const profile = profiles.find(p => p.id === profileId);

    if (!profile || !profile.autoActivate) {
      return [];
    }

    const guardClasses: Type<CanActivate>[] = [];

    for (const guardId of profile.guards) {
      const guard = await this.registry.getGuard(guardId);
      if (guard) {
        const guardClass = await this.registry.loadGuardClass(guard);
        guardClasses.push(guardClass);
      }
    }

    return guardClasses;
  }
}
```

---

## 5. آلية التفعيل التلقائي للـ YAML Guards

### 5.1 CI/CD Auto-Check

**الملف:** `.github/workflows/guards-auto-check.yml` (مخطط)

```yaml
name: Guards Auto Check
on:
  pull_request:
    types: [opened, synchronize, reopened]

jobs:
  guards-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Auto Discover Guards
        run: |
          python scripts/auto_discover_guards.py \
            --config dashboards/guards/guards.yml \
            --registry registry/GUARDS_REGISTRY.json
      
      - name: Auto Run Guards
        run: |
          python scripts/auto_run_guards.py \
            --config dashboards/guards/guards.yml \
            --auto-fix
      
      - name: Auto Update Status
        run: |
          python scripts/auto_update_guard_status.py \
            --config dashboards/guards/guards.yml \
            --report dist/guards_report.json
```

### 5.2 Auto-Discovery Script

**الملف:** `scripts/auto_discover_guards.py` (مخطط)

```python
#!/usr/bin/env python3
"""
اكتشاف تلقائي للحراس من Registry وإضافتها إلى guards.yml
"""
import json
import yaml
import sys
from pathlib import Path

def discover_guards(registry_path, guards_yml_path):
    # Load registry
    with open(registry_path, 'r') as f:
        registry = json.load(f)
    
    # Load guards.yml
    with open(guards_yml_path, 'r') as f:
        guards_yml = yaml.safe_load(f)
    
    # Find guards with autoActivate: true
    auto_guards = [
        guard for guard in registry.get('guards', [])
        if guard.get('autoActivate', False)
    ]
    
    # Add missing guards to guards.yml
    existing_ids = {check['id'] for check in guards_yml.get('checks', [])}
    
    for guard in auto_guards:
        if guard['id'] not in existing_ids:
            guards_yml['checks'].append({
                'id': guard['id'],
                'description': guard.get('name', ''),
                'evidence': f"registry/GUARDS_REGISTRY.json#{guard['id']}",
                'status': 'pending',
                'notes': 'Auto-discovered from registry'
            })
    
    # Save updated guards.yml
    with open(guards_yml_path, 'w') as f:
        yaml.dump(guards_yml, f, default_flow_style=False)
    
    print(f"✅ Discovered {len(auto_guards)} guards")
    print(f"✅ Added {len([g for g in auto_guards if g['id'] not in existing_ids])} new guards")

if __name__ == '__main__':
    discover_guards(
        sys.argv[1] if len(sys.argv) > 1 else 'registry/GUARDS_REGISTRY.json',
        sys.argv[2] if len(sys.argv) > 2 else 'dashboards/guards/guards.yml'
    )
```

---

## 6. آلية التفعيل التلقائي الذكية

### 6.1 Smart Guard Activation

**الملف:** `src/core/guards/smart-guards-activation.service.ts` (مخطط)

```typescript
@Injectable()
export class SmartGuardsActivationService {
  constructor(
    private registry: GuardsRegistryService,
    private profile: GuardsProfileService,
    private config: ConfigService,
  ) {}

  /**
   * تفعيل تلقائي ذكي للحراس
   */
  async smartActivate(): Promise<Type<CanActivate>[]> {
    const guards: Type<CanActivate>[] = [];

    // 1. Load from profile
    const profileGuards = await this.profile.getProfileGuards();
    guards.push(...profileGuards);

    // 2. Load auto-activate guards from registry
    const autoGuards = await this.registry.registerAutoGuards();
    guards.push(...autoGuards);

    // 3. Load guards based on service
    const serviceGuards = await this.getServiceGuards();
    guards.push(...serviceGuards);

    // 4. Remove duplicates
    const uniqueGuards = Array.from(
      new Map(guards.map(guard => [guard.name, guard])).values()
    );

    return uniqueGuards;
  }

  /**
   * الحصول على الحراس الخاصة بالخدمة
   */
  private async getServiceGuards(): Promise<Type<CanActivate>[]> {
    const serviceName = this.config.get<string>('SERVICE_NAME');
    const guards = await this.registry.getGuardsByService(serviceName);
    
    return Promise.all(
      guards.map(guard => this.registry.loadGuardClass(guard))
    );
  }
}
```

### 6.2 Conditional Auto-Activation

```typescript
// Guard with conditional activation
@Injectable()
export class DashPerfGuard implements CanActivate {
  constructor(
    private config: ConfigService,
    private metrics: MetricsService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    // Auto-activate only if performance monitoring is enabled
    const perfMonitoringEnabled = this.config.get<boolean>(
      'PERF_MONITORING_ENABLED',
      false
    );

    if (!perfMonitoringEnabled) {
      return true; // Skip guard if monitoring is disabled
    }

    // Guard logic
    const start = Date.now();
    // ...
    
    return true;
  }
}
```

---

## 7. أمثلة عملية

### 7.1 تفعيل تلقائي لـ Dashboard Guards

```typescript
// 1. إضافة Guard إلى Registry
// registry/GUARDS_REGISTRY.json
{
  "id": "G-DASH-IA",
  "autoActivate": true,  // ✅ تفعيل تلقائي
  "environments": ["production", "staging"],
  "implementation": {
    "file": "src/core/guards/dashboard/dash-ia.guard.ts",
    "class": "DashIaGuard"
  }
}

// 2. Guard implementation
@AutoActivate()  // ✅ تفعيل تلقائي
@Injectable()
export class DashIaGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    // Guard logic
    return true;
  }
}

// 3. سيتم تفعيله تلقائياً عند بدء التطبيق!
```

### 7.2 تفعيل تلقائي حسب البيئة

```typescript
// registry/GUARDS_PROFILES.json
{
  "profiles": [
    {
      "id": "profile-production",
      "autoActivate": true,
      "guards": [
        "G-DASH-IA",
        "G-DASH-GRID",
        "G-DASH-PERF",
        "G-BAR-A11Y"
      ]
    }
  ]
}

// سيتم تفعيل هذه الحراس تلقائياً في production!
```

---

## 8. الخلاصة

### ✅ ما يعمل تلقائياً حالياً:

1. **Global Guards (APP_GUARD)** - ✅ تعمل تلقائياً على جميع Routes
2. **YAML Guards (CI/CD)** - ✅ تعمل تلقائياً في CI/CD pipeline

### ⏳ ما يمكن تفعيله تلقائياً (مخطط):

1. **Auto-Discovery** - اكتشاف تلقائي من المجلدات
2. **Auto-Registration** - تسجيل تلقائي من Registry
3. **Profile-Based** - تفعيل تلقائي حسب البروفايل
4. **Service-Based** - تفعيل تلقائي حسب الخدمة
5. **Conditional** - تفعيل تلقائي حسب الشروط

### 🎯 الخطوات التالية:

1. ✅ **تنفيذ Guards Registry Service** - لتحميل الحراس من Registry
2. ✅ **تنفيذ Guards Profile Service** - للتفعيل حسب البروفايل
3. ✅ **تنفيذ Auto-Discovery** - لاكتشاف الحراس تلقائياً
4. ✅ **ربط CI/CD** - للتفعيل التلقائي في CI/CD

---

**آخر تحديث:** 2025-01-XX  
**المسؤول:** فريق الحوكمة والأمان  
**الحالة:** جاهز للتنفيذ

