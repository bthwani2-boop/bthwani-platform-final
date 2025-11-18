import { Module, forwardRef } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { FinModule } from '../fin/fin.module';
import {
  AssetEntity,
  AssetAssignmentEntity,
  DepreciationEntryEntity,
} from '../../../services/srv-assets/src/infrastructure/entities';
import {
  AssetRepository,
  DepreciationEntryRepository,
} from '../../../services/srv-assets/src/infrastructure/repositories';
import {
  DepreciationEngine,
  DepreciationFinIntegrationService,
} from '../../../services/srv-assets/src/application/services';
import {
  AssetsAssetController,
  AssetsDepreciationController,
} from '../../../services/srv-assets/src/interfaces/controllers';

@Module({
  imports: [
    forwardRef(() => FinModule),
    MikroOrmModule.forFeature([
      AssetEntity,
      AssetAssignmentEntity,
      DepreciationEntryEntity,
    ]),
  ],
  controllers: [
    AssetsAssetController,
    AssetsDepreciationController,
  ],
  providers: [
    AssetRepository,
    DepreciationEntryRepository,
    DepreciationEngine,
    DepreciationFinIntegrationService,
  ],
  exports: [
    DepreciationEngine,
  ],
})
export class AssetsModule {}

