import { Module, forwardRef } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { CoreModule } from '../../core/core.module';
import { SharedModule } from '../../shared/shared.module';
import { DshModule } from '../dsh/dsh.module';
import { ArbModule } from '../arb/arb.module';
import { WltModule } from '../wlt/wlt.module';
import { PartnerAuthController } from './controllers/partner-auth.controller';
import { PartnerPortalController } from './controllers/partner-portal.controller';
import { PartnerApiController } from './controllers/partner-api.controller';
import { PartnerAuthService } from './services/partner-auth.service';
import { PartnerRoleService } from './services/partner-role.service';
import { PartnerIdentityAdapter } from './adapters/partner-identity.adapter';
import { PartnerRepository } from './repositories/partner.repository';
import { PartnerBranchRepository } from './repositories/partner-branch.repository';
import { PartnerEntity } from './entities/partner.entity';
import { PartnerBranchEntity } from './entities/partner-branch.entity';

@Module({
  imports: [
    HttpModule,
    forwardRef(() => CoreModule),
    SharedModule,
    DshModule,
    ArbModule,
    WltModule,
    MikroOrmModule.forFeature([PartnerEntity, PartnerBranchEntity]),
  ],
  controllers: [PartnerAuthController, PartnerPortalController, PartnerApiController],
  providers: [
    PartnerAuthService,
    PartnerRoleService,
    PartnerIdentityAdapter,
    PartnerRepository,
    PartnerBranchRepository,
  ],
  exports: [PartnerAuthService, PartnerRoleService, PartnerRepository],
})
export class PartnerModule {}
