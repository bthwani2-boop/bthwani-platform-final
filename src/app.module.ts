import { Module } from '@nestjs/common';
import { CoreModule } from './core/core.module';
import { SharedModule } from './shared/shared.module';
import { ConfigModule } from './config/config.module';
import { DshModule } from './modules/dsh/dsh.module';
import { KnzModule } from './modules/knz/knz.module';
import { EsfModule } from './modules/esf/esf.module';
import { ArbModule } from './modules/arb/arb.module';
import { KwdModule } from './modules/kwd/kwd.module';
import { SndModule } from './modules/snd/snd.module';
import { WltModule } from './modules/wlt/wlt.module';
import { AmnModule } from './modules/amn/amn.module';
import { MrfModule } from './modules/mrf/mrf.module';
import { FieldModule } from './modules/field/field.module';
import { PartnerModule } from './modules/partner/partner.module';
import { CaptainModule } from './modules/captain/captain.module';
import { HeatmapModule } from './modules/heatmap/heatmap.module';
import { FinModule } from './modules/fin/fin.module';
import { HrModule } from './modules/hr/hr.module';
import { AssetsModule } from './modules/assets/assets.module';

@Module({
  imports: [
    ConfigModule,
    CoreModule,
    SharedModule,
    DshModule,
    KnzModule,
    EsfModule,
    ArbModule,
    KwdModule,
    WltModule,
    SndModule,
    AmnModule,
    MrfModule,
    PartnerModule,
    FieldModule,
    CaptainModule,
    HeatmapModule,
    FinModule,
    HrModule,
    AssetsModule,
  ],
})
export class AppModule {}
