import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { HeatmapController } from './controllers/heatmap.controller';
import { HeatmapService } from './services/heatmap.service';
import { HeatmapRepository } from './repositories/heatmap.repository';
import { SharedModule } from '../../shared/shared.module';
import { DshModule } from '../dsh/dsh.module';
import { AmnModule } from '../amn/amn.module';

@Module({
  imports: [
    HttpModule,
    SharedModule,
    DshModule,
    AmnModule,
    MikroOrmModule.forFeature([]), // Register for EntityManager injection
  ],
  controllers: [HeatmapController],
  providers: [HeatmapService, HeatmapRepository],
  exports: [HeatmapService, HeatmapRepository],
})
export class HeatmapModule {}

