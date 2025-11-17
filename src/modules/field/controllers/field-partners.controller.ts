import {
  Controller,
  Get,
  Post,
  Patch,
  Put,
  Param,
  Query,
  Body,
  Headers,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FieldPartnersService } from '../services/field-partners.service';
import { CreatePartnerLeadDto } from '../dto/partners/create-partner-lead.dto';
import { UpdatePartnerLeadDto } from '../dto/partners/update-partner-lead.dto';
import { SubmitSiteSurveyDto } from '../dto/partners/submit-site-survey.dto';
import { SubmitKycDocsDto } from '../dto/partners/submit-kyc-docs.dto';
import { SubmitConsentDto } from '../dto/partners/submit-consent.dto';
import { SubmitReadinessDto } from '../dto/partners/submit-readiness.dto';
import { GetPartnerDto } from '../dto/partners/get-partner.dto';
import { ListPartnersDto } from '../dto/partners/list-partners.dto';
import { SubmitIdentityDto } from '../dto/partners/submit-identity.dto';
import { CreateStoreDto } from '../dto/partners/create-store.dto';
import { UpdateStoreDto } from '../dto/partners/update-store.dto';
import { SetZonesDto } from '../dto/partners/set-zones.dto';
import { SetDeliveryModesDto } from '../dto/partners/set-delivery-modes.dto';
import { SetCommissionDto } from '../dto/partners/set-commission.dto';
import { SetBankDetailsDto } from '../dto/partners/set-bank-details.dto';
import { InviteManagerDto } from '../dto/partners/invite-manager.dto';
import { RejectPartnerDto } from '../dto/partners/reject-partner.dto';
import { CurrentUser } from '../../../core/decorators/current-user.decorator';
import { JwtPayload } from '../../../core/strategies/jwt.strategy';
import { RateLimit } from '../../../core/guards/rate-limit.guard';

/**
 * Field Partners Controller
 *
 * Handles partner onboarding flows:
 * - Lead capture
 * - Site survey
 * - KYC/document collection
 * - Consent/contract acknowledgment
 * - Readiness checklist
 * - Partner profile viewing
 */
@Controller('field/partners')
export class FieldPartnersController {
  constructor(private readonly partnersService: FieldPartnersService) {}

  @Post('leads')
  @HttpCode(HttpStatus.CREATED)
  @RateLimit({ ttl: 60, limit: 10 })
  async createPartnerLead(
    @Body() createDto: CreatePartnerLeadDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.partnersService.createPartnerLead(
      user.sub,
      createDto,
      idempotencyKey,
    );
  }

  @Patch('leads/:partner_id')
  @HttpCode(HttpStatus.OK)
  async updatePartnerLead(
    @Param() params: GetPartnerDto,
    @Body() updateDto: UpdatePartnerLeadDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.partnersService.updatePartnerLead(
      params.partner_id,
      user.sub,
      updateDto,
      idempotencyKey,
    );
  }

  @Post(':partner_id/site-survey')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ ttl: 60, limit: 5 })
  async submitSiteSurvey(
    @Param() params: GetPartnerDto,
    @Body() surveyDto: SubmitSiteSurveyDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.partnersService.submitSiteSurvey(
      params.partner_id,
      user.sub,
      surveyDto,
      idempotencyKey,
    );
  }

  @Post(':partner_id/kyc-docs')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ ttl: 60, limit: 5 })
  async submitKycDocs(
    @Param() params: GetPartnerDto,
    @Body() kycDto: SubmitKycDocsDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.partnersService.submitKycDocs(
      params.partner_id,
      user.sub,
      kycDto,
      idempotencyKey,
    );
  }

  @Post(':partner_id/consent')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ ttl: 60, limit: 3 })
  async submitConsent(
    @Param() params: GetPartnerDto,
    @Body() consentDto: SubmitConsentDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.partnersService.submitConsent(
      params.partner_id,
      user.sub,
      consentDto,
      idempotencyKey,
    );
  }

  @Post(':partner_id/readiness')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ ttl: 60, limit: 3 })
  async submitReadiness(
    @Param() params: GetPartnerDto,
    @Body() readinessDto: SubmitReadinessDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.partnersService.submitReadiness(
      params.partner_id,
      user.sub,
      readinessDto,
      idempotencyKey,
    );
  }

  @Get()
  async listPartners(
    @Query() query: ListPartnersDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.partnersService.listPartners(user.sub, {
      ...(query.cursor !== undefined && { cursor: query.cursor }),
      ...(query.limit !== undefined && { limit: query.limit }),
      ...(query.status !== undefined && { status: query.status }),
      ...(query.search !== undefined && { search: query.search }),
    });
  }

  @Get(':partner_id')
  async getPartner(
    @Param() params: GetPartnerDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.partnersService.getPartner(params.partner_id, user.sub);
  }

  @Post(':partner_id/visits')
  @HttpCode(HttpStatus.CREATED)
  @RateLimit({ ttl: 60, limit: 5 })
  async createUnplannedVisit(
    @Param() params: GetPartnerDto,
    @Body() visitDto: { notes?: string; purpose: string },
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.partnersService.createUnplannedVisit(
      params.partner_id,
      user.sub,
      visitDto,
      idempotencyKey,
    );
  }

  // Partner Identity Submission
  @Post(':partner_id/identity')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ ttl: 60, limit: 5 })
  async submitIdentity(
    @Param() params: GetPartnerDto,
    @Body() identityDto: SubmitIdentityDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.partnersService.submitIdentity(
      params.partner_id,
      user.sub,
      identityDto,
      idempotencyKey,
    );
  }

  // Partner Documents Upload (alias for kyc-docs to match catalog)
  @Post(':partner_id/documents')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ ttl: 60, limit: 5 })
  async uploadDocuments(
    @Param() params: GetPartnerDto,
    @Body() documentsDto: SubmitKycDocsDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.partnersService.submitKycDocs(
      params.partner_id,
      user.sub,
      documentsDto,
      idempotencyKey,
    );
  }

  // Store Management
  @Post(':partner_id/stores')
  @HttpCode(HttpStatus.CREATED)
  @RateLimit({ ttl: 60, limit: 10 })
  async createStore(
    @Param() params: GetPartnerDto,
    @Body() storeDto: CreateStoreDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.partnersService.createStore(
      params.partner_id,
      user.sub,
      storeDto,
      idempotencyKey,
    );
  }

  // Store Management (separate controller path for stores)
  @Patch('stores/:store_id')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ ttl: 60, limit: 10 })
  async updateStore(
    @Param('store_id') storeId: string,
    @Body() storeDto: UpdateStoreDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.partnersService.updateStore(
      storeId,
      user.sub,
      storeDto,
      idempotencyKey,
    );
  }

  @Get('stores/:store_id')
  async getStore(
    @Param('store_id') storeId: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.partnersService.getStore(storeId, user.sub);
  }

  // Store Zones
  @Put('stores/:store_id/zones')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ ttl: 60, limit: 5 })
  async setZones(
    @Param('store_id') storeId: string,
    @Body() zonesDto: SetZonesDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.partnersService.setZones(
      storeId,
      user.sub,
      zonesDto,
      idempotencyKey,
    );
  }

  // Delivery Modes
  @Put('stores/:store_id/delivery-modes')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ ttl: 60, limit: 5 })
  async setDeliveryModes(
    @Param('store_id') storeId: string,
    @Body() modesDto: SetDeliveryModesDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.partnersService.setDeliveryModes(
      storeId,
      user.sub,
      modesDto,
      idempotencyKey,
    );
  }

  // Commission/Pricing
  @Put('stores/:store_id/commission')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ ttl: 60, limit: 5 })
  async setCommission(
    @Param('store_id') storeId: string,
    @Body() commissionDto: SetCommissionDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.partnersService.setCommission(
      storeId,
      user.sub,
      commissionDto,
      idempotencyKey,
    );
  }

  // Bank Details
  @Put(':partner_id/bank')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ ttl: 60, limit: 3 })
  async setBankDetails(
    @Param() params: GetPartnerDto,
    @Body() bankDto: SetBankDetailsDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.partnersService.setBankDetails(
      params.partner_id,
      user.sub,
      bankDto,
      idempotencyKey,
    );
  }

  // User Invitation
  @Post(':partner_id/users/invite')
  @HttpCode(HttpStatus.CREATED)
  @RateLimit({ ttl: 60, limit: 5 })
  async inviteManager(
    @Param() params: GetPartnerDto,
    @Body() inviteDto: InviteManagerDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.partnersService.inviteManager(
      params.partner_id,
      user.sub,
      inviteDto,
      idempotencyKey,
    );
  }

  // Review Submission
  @Post(':partner_id/submit-review')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ ttl: 60, limit: 3 })
  async submitForReview(
    @Param() params: GetPartnerDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.partnersService.submitForReview(
      params.partner_id,
      user.sub,
      idempotencyKey,
    );
  }

  // Pending Queue
  @Get('pending')
  async listPending(
    @Query() query: { cursor?: string; limit?: number },
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.partnersService.listPartners(user.sub, {
      status: 'pending',
      ...(query.cursor !== undefined && { cursor: query.cursor }),
      ...(query.limit !== undefined && { limit: query.limit }),
    });
  }

  // Partner Decision (Approve/Reject)
  @Post(':partner_id/approve')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ ttl: 60, limit: 3 })
  async approvePartner(
    @Param() params: GetPartnerDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.partnersService.approvePartner(
      params.partner_id,
      user.sub,
      idempotencyKey,
    );
  }

  @Post(':partner_id/reject')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ ttl: 60, limit: 3 })
  async rejectPartner(
    @Param() params: GetPartnerDto,
    @Body() rejectDto: RejectPartnerDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.partnersService.rejectPartner(
      params.partner_id,
      user.sub,
      rejectDto,
      idempotencyKey,
    );
  }
}

