import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';

// Entities
import {
  RuntimeVariableEntity,
  FeatureFlagEntity,
  ProviderConfigEntity,
  AuditLogEntity,
  ServiceToggleEntity,
} from '../../../services/srv-controlplane/src/infrastructure/entities';

// Repositories
import {
  RuntimeVariableRepository,
  FeatureFlagRepository,
  AuditLogRepository,
} from '../../../services/srv-controlplane/src/infrastructure/repositories';

// Services
import {
  RuntimeVarsService,
  FeatureFlagsService,
} from '../../../services/srv-controlplane/src/application/services';

// Controllers
import {
  RuntimeVariablesController,
  FeatureFlagsController,
} from '../../../services/srv-controlplane/src/interfaces/controllers';

@Module({
  imports: [
    MikroOrmModule.forFeature([
      RuntimeVariableEntity,
      FeatureFlagEntity,
      ProviderConfigEntity,
      AuditLogEntity,
      ServiceToggleEntity,
    ]),
  ],
  controllers: [
    RuntimeVariablesController,
    FeatureFlagsController,
  ],
  providers: [
    // Repositories
    RuntimeVariableRepository,
    FeatureFlagRepository,
    AuditLogRepository,

    // Services
    RuntimeVarsService,
    FeatureFlagsService,
  ],
  exports: [
    RuntimeVarsService,
    FeatureFlagsService,
    RuntimeVariableRepository,
    FeatureFlagRepository,
    AuditLogRepository,
  ],
})
export class ControlPlaneModule {}
