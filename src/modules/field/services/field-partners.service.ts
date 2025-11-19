import { Injectable, NotFoundException } from '@nestjs/common';
import { FieldPartnerOnboardingAdapter } from '../adapters/field-partner-onboarding.adapter';
import { FieldTaskEngineAdapter } from '../adapters/field-task-engine.adapter';
import { LoggerService } from '../../../core/services/logger.service';
import { FieldAuditLogger } from './field-audit-logger.service';
import { CreatePartnerLeadDto } from '../dto/partners/create-partner-lead.dto';
import { UpdatePartnerLeadDto } from '../dto/partners/update-partner-lead.dto';
import { SubmitSiteSurveyDto } from '../dto/partners/submit-site-survey.dto';
import { SubmitKycDocsDto } from '../dto/partners/submit-kyc-docs.dto';
import { SubmitConsentDto } from '../dto/partners/submit-consent.dto';
import { SubmitReadinessDto } from '../dto/partners/submit-readiness.dto';
import { SubmitIdentityDto } from '../dto/partners/submit-identity.dto';
import { CreateStoreDto } from '../dto/partners/create-store.dto';
import { UpdateStoreDto } from '../dto/partners/update-store.dto';
import { SetZonesDto } from '../dto/partners/set-zones.dto';
import { SetDeliveryModesDto } from '../dto/partners/set-delivery-modes.dto';
import { SetCommissionDto } from '../dto/partners/set-commission.dto';
import { SetBankDetailsDto } from '../dto/partners/set-bank-details.dto';
import { InviteManagerDto } from '../dto/partners/invite-manager.dto';
import { RejectPartnerDto } from '../dto/partners/reject-partner.dto';

interface ListPartnersOptions {
  cursor?: string;
  limit?: number;
  status?: string;
  search?: string;
}

/**
 * Field Partners Service
 *
 * Orchestrates partner onboarding flows.
 */
@Injectable()
export class FieldPartnersService {
  constructor(
    private readonly partnerOnboardingAdapter: FieldPartnerOnboardingAdapter,
    private readonly taskEngineAdapter: FieldTaskEngineAdapter,
    private readonly auditLogger: FieldAuditLogger,
    private readonly logger: LoggerService,
  ) {}

  async createPartnerLead(
    agentId: string,
    createDto: CreatePartnerLeadDto,
    idempotencyKey: string,
  ): Promise<unknown> {
    this.logger.log('Partner lead creation', {
      agentId,
      tradeName: createDto.trade_name,
    });

    const partner = await this.partnerOnboardingAdapter.createPartnerLead(
      {
        legal_name: createDto.legal_name,
        trade_name: createDto.trade_name,
        category: createDto.category,
        address: createDto.address,
        latitude: createDto.latitude,
        longitude: createDto.longitude,
        contacts: createDto.contacts,
        ...(createDto.notes !== undefined && { notes: createDto.notes }),
      },
      agentId,
      idempotencyKey,
    );

    await this.auditLogger.log({
      entityType: 'partner',
      entityId: partner.id,
      action: 'create_lead',
      userId: agentId,
      newValues: {
        trade_name: createDto.trade_name,
        category: createDto.category,
      },
    });

    return partner;
  }

  async updatePartnerLead(
    partnerId: string,
    agentId: string,
    updateDto: UpdatePartnerLeadDto,
    idempotencyKey: string,
  ): Promise<unknown> {
    this.logger.log('Partner lead update', { partnerId, agentId });

    const updateData: Record<string, unknown> = {};
    if (updateDto.trade_name !== undefined) updateData.trade_name = updateDto.trade_name;
    if (updateDto.category !== undefined) updateData.category = updateDto.category;
    if (updateDto.address !== undefined) updateData.address = updateDto.address;
    if (updateDto.contacts !== undefined) updateData.contacts = updateDto.contacts;
    if (updateDto.notes !== undefined) updateData.notes = updateDto.notes;

    const partner = await this.partnerOnboardingAdapter.updatePartnerLead(
      partnerId,
      updateData,
      agentId,
      idempotencyKey,
    );

    await this.auditLogger.log({
      entityType: 'partner',
      entityId: partnerId,
      action: 'update_lead',
      userId: agentId,
      newValues: updateData,
    });

    return partner;
  }

  async submitSiteSurvey(
    partnerId: string,
    agentId: string,
    surveyDto: SubmitSiteSurveyDto,
    idempotencyKey: string,
  ): Promise<unknown> {
    this.logger.log('Site survey submission', { partnerId, agentId });

    const surveyData: {
      verified_address: string;
      latitude: number;
      longitude: number;
      accuracy_meters?: number;
      facility_basics?: string;
      photo_media_ids?: string[];
      notes?: string;
    } = {
      verified_address: surveyDto.verified_address,
      latitude: surveyDto.latitude,
      longitude: surveyDto.longitude,
    };
    if (surveyDto.accuracy_meters !== undefined)
      surveyData.accuracy_meters = surveyDto.accuracy_meters;
    if (surveyDto.facility_basics !== undefined)
      surveyData.facility_basics = surveyDto.facility_basics;
    if (surveyDto.photo_media_ids !== undefined)
      surveyData.photo_media_ids = surveyDto.photo_media_ids;
    if (surveyDto.notes !== undefined) surveyData.notes = surveyDto.notes;

    const result = await this.partnerOnboardingAdapter.submitSiteSurvey(
      partnerId,
      surveyData,
      agentId,
      idempotencyKey,
    );

    await this.auditLogger.log({
      entityType: 'partner',
      entityId: partnerId,
      action: 'submit_site_survey',
      userId: agentId,
      metadata: {
        latitude: surveyDto.latitude,
        longitude: surveyDto.longitude,
      },
    });

    return result;
  }

  async submitKycDocs(
    partnerId: string,
    agentId: string,
    kycDto: SubmitKycDocsDto,
    idempotencyKey: string,
  ): Promise<unknown> {
    this.logger.log('KYC docs submission', { partnerId, agentId });

    const result = await this.partnerOnboardingAdapter.submitKycDocs(
      partnerId,
      kycDto.documents,
      agentId,
      idempotencyKey,
    );

    await this.auditLogger.log({
      entityType: 'partner',
      entityId: partnerId,
      action: 'submit_kyc_docs',
      userId: agentId,
      metadata: {
        document_count: kycDto.documents.length,
      },
    });

    return result;
  }

  async submitConsent(
    partnerId: string,
    agentId: string,
    consentDto: SubmitConsentDto,
    idempotencyKey: string,
  ): Promise<unknown> {
    this.logger.log('Consent submission', { partnerId, agentId });

    const consentData: {
      consent_given: boolean;
      signature_media_id?: string;
      terms_version?: string;
    } = {
      consent_given: consentDto.consent_given,
    };
    if (consentDto.signature_media_id !== undefined)
      consentData.signature_media_id = consentDto.signature_media_id;
    if (consentDto.terms_version !== undefined)
      consentData.terms_version = consentDto.terms_version;

    const result = await this.partnerOnboardingAdapter.submitConsent(
      partnerId,
      consentData,
      agentId,
      idempotencyKey,
    );

    await this.auditLogger.log({
      entityType: 'partner',
      entityId: partnerId,
      action: 'submit_consent',
      userId: agentId,
      metadata: {
        consent_given: consentDto.consent_given,
      },
    });

    return result;
  }

  async submitReadiness(
    partnerId: string,
    agentId: string,
    readinessDto: SubmitReadinessDto,
    idempotencyKey: string,
  ): Promise<unknown> {
    this.logger.log('Readiness submission', { partnerId, agentId });

    const readinessData: {
      checks: Array<{ item_id: string; passed: boolean; notes?: string }>;
      status: 'ready' | 'needs_followup';
      followup_notes?: string;
    } = {
      checks: readinessDto.checks.map((c) => ({
        item_id: c.item_id,
        passed: c.passed,
        ...(c.notes !== undefined && { notes: c.notes }),
      })),
      status: readinessDto.status,
    };
    if (readinessDto.followup_notes !== undefined)
      readinessData.followup_notes = readinessDto.followup_notes;

    const result = await this.partnerOnboardingAdapter.submitReadiness(
      partnerId,
      readinessData,
      agentId,
      idempotencyKey,
    );

    if (readinessDto.status === 'needs_followup' && readinessDto.followup_notes) {
      await this.taskEngineAdapter.createFollowupTask(
        partnerId,
        agentId,
        readinessDto.followup_notes,
      );
    }

    await this.auditLogger.log({
      entityType: 'partner',
      entityId: partnerId,
      action: 'submit_readiness',
      userId: agentId,
      metadata: {
        status: readinessDto.status,
      },
    });

    return result;
  }

  async listPartners(agentId: string, options: ListPartnersOptions): Promise<unknown> {
    return this.partnerOnboardingAdapter.listPartners(agentId, options);
  }

  async getPartner(partnerId: string, agentId: string): Promise<unknown> {
    const partner = await this.partnerOnboardingAdapter.getPartner(partnerId, agentId);

    if (!partner) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/field/partner_not_found',
        title: 'Partner Not Found',
        status: 404,
        code: 'FIELD-404-PARTNER-NOT-FOUND',
        detail: `Partner ${partnerId} not found`,
      });
    }

    return partner;
  }

  async createUnplannedVisit(
    partnerId: string,
    agentId: string,
    visitDto: { notes?: string; purpose: string },
    idempotencyKey: string,
  ): Promise<unknown> {
    this.logger.log('Unplanned visit creation', { partnerId, agentId });

    const visitData: {
      agent_id: string;
      purpose: string;
      notes?: string;
    } = {
      agent_id: agentId,
      purpose: visitDto.purpose,
    };
    if (visitDto.notes !== undefined) visitData.notes = visitDto.notes;

    const result = await this.partnerOnboardingAdapter.createUnplannedVisit(
      partnerId,
      visitData,
      idempotencyKey,
    );

    await this.auditLogger.log({
      entityType: 'partner',
      entityId: partnerId,
      action: 'create_unplanned_visit',
      userId: agentId,
      metadata: {
        purpose: visitDto.purpose,
      },
    });

    return result;
  }

  async submitIdentity(
    partnerId: string,
    agentId: string,
    identityDto: SubmitIdentityDto,
    idempotencyKey: string,
  ): Promise<unknown> {
    this.logger.log('Identity submission', { partnerId, agentId });

    const result = await this.partnerOnboardingAdapter.submitIdentity(
      partnerId,
      identityDto,
      agentId,
      idempotencyKey,
    );

    await this.auditLogger.log({
      entityType: 'partner',
      entityId: partnerId,
      action: 'submit_identity',
      userId: agentId,
    });

    return result;
  }

  async createStore(
    partnerId: string,
    agentId: string,
    storeDto: CreateStoreDto,
    idempotencyKey: string,
  ): Promise<unknown> {
    this.logger.log('Store creation', { partnerId, agentId });

    const result = await this.partnerOnboardingAdapter.createStore(
      partnerId,
      storeDto,
      agentId,
      idempotencyKey,
    );

    const storeId = (result as { id?: string })?.id || 'unknown';

    await this.auditLogger.log({
      entityType: 'store',
      entityId: storeId,
      action: 'create_store',
      userId: agentId,
      metadata: {
        partner_id: partnerId,
      },
    });

    return result;
  }

  async updateStore(
    storeId: string,
    agentId: string,
    storeDto: UpdateStoreDto,
    idempotencyKey: string,
  ): Promise<unknown> {
    this.logger.log('Store update', { storeId, agentId });

    const result = await this.partnerOnboardingAdapter.updateStore(
      storeId,
      storeDto,
      agentId,
      idempotencyKey,
    );

    await this.auditLogger.log({
      entityType: 'store',
      entityId: storeId,
      action: 'update_store',
      userId: agentId,
      newValues: storeDto as Record<string, unknown>,
    });

    return result;
  }

  async getStore(storeId: string, agentId: string): Promise<unknown> {
    return this.partnerOnboardingAdapter.getStore(storeId, agentId);
  }

  async setZones(
    storeId: string,
    agentId: string,
    zonesDto: SetZonesDto,
    idempotencyKey: string,
  ): Promise<unknown> {
    this.logger.log('Zones setup', { storeId, agentId });

    const result = await this.partnerOnboardingAdapter.setZones(
      storeId,
      zonesDto,
      agentId,
      idempotencyKey,
    );

    await this.auditLogger.log({
      entityType: 'store',
      entityId: storeId,
      action: 'set_zones',
      userId: agentId,
    });

    return result;
  }

  async setDeliveryModes(
    storeId: string,
    agentId: string,
    modesDto: SetDeliveryModesDto,
    idempotencyKey: string,
  ): Promise<unknown> {
    this.logger.log('Delivery modes setup', { storeId, agentId });

    const result = await this.partnerOnboardingAdapter.setDeliveryModes(
      storeId,
      modesDto,
      agentId,
      idempotencyKey,
    );

    await this.auditLogger.log({
      entityType: 'store',
      entityId: storeId,
      action: 'set_delivery_modes',
      userId: agentId,
    });

    return result;
  }

  async setCommission(
    storeId: string,
    agentId: string,
    commissionDto: SetCommissionDto,
    idempotencyKey: string,
  ): Promise<unknown> {
    this.logger.log('Commission setup', { storeId, agentId });

    const result = await this.partnerOnboardingAdapter.setCommission(
      storeId,
      commissionDto,
      agentId,
      idempotencyKey,
    );

    await this.auditLogger.log({
      entityType: 'store',
      entityId: storeId,
      action: 'set_commission',
      userId: agentId,
    });

    return result;
  }

  async setBankDetails(
    partnerId: string,
    agentId: string,
    bankDto: SetBankDetailsDto,
    idempotencyKey: string,
  ): Promise<unknown> {
    this.logger.log('Bank details setup', { partnerId, agentId });

    const result = await this.partnerOnboardingAdapter.setBankDetails(
      partnerId,
      bankDto,
      agentId,
      idempotencyKey,
    );

    await this.auditLogger.log({
      entityType: 'partner',
      entityId: partnerId,
      action: 'set_bank_details',
      userId: agentId,
    });

    return result;
  }

  async inviteManager(
    partnerId: string,
    agentId: string,
    inviteDto: InviteManagerDto,
    idempotencyKey: string,
  ): Promise<unknown> {
    this.logger.log('Manager invitation', { partnerId, agentId });

    const result = await this.partnerOnboardingAdapter.inviteManager(
      partnerId,
      inviteDto,
      agentId,
      idempotencyKey,
    );

    await this.auditLogger.log({
      entityType: 'partner',
      entityId: partnerId,
      action: 'invite_manager',
      userId: agentId,
      metadata: {
        email: inviteDto.email,
      },
    });

    return result;
  }

  async submitForReview(
    partnerId: string,
    agentId: string,
    idempotencyKey: string,
  ): Promise<unknown> {
    this.logger.log('Review submission', { partnerId, agentId });

    const result = await this.partnerOnboardingAdapter.submitForReview(
      partnerId,
      agentId,
      idempotencyKey,
    );

    await this.auditLogger.log({
      entityType: 'partner',
      entityId: partnerId,
      action: 'submit_for_review',
      userId: agentId,
    });

    return result;
  }

  async approvePartner(
    partnerId: string,
    agentId: string,
    idempotencyKey: string,
  ): Promise<unknown> {
    this.logger.log('Partner approval', { partnerId, agentId });

    const result = await this.partnerOnboardingAdapter.approvePartner(
      partnerId,
      agentId,
      idempotencyKey,
    );

    await this.auditLogger.log({
      entityType: 'partner',
      entityId: partnerId,
      action: 'approve_partner',
      userId: agentId,
    });

    return result;
  }

  async rejectPartner(
    partnerId: string,
    agentId: string,
    rejectDto: RejectPartnerDto,
    idempotencyKey: string,
  ): Promise<unknown> {
    this.logger.log('Partner rejection', { partnerId, agentId });

    const result = await this.partnerOnboardingAdapter.rejectPartner(
      partnerId,
      rejectDto,
      agentId,
      idempotencyKey,
    );

    await this.auditLogger.log({
      entityType: 'partner',
      entityId: partnerId,
      action: 'reject_partner',
      userId: agentId,
      metadata: {
        reason: rejectDto.reason,
      },
    });

    return result;
  }
}
