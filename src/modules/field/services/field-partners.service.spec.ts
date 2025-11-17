import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { FieldPartnersService } from './field-partners.service';
import { FieldPartnerOnboardingAdapter } from '../adapters/field-partner-onboarding.adapter';
import { FieldTaskEngineAdapter } from '../adapters/field-task-engine.adapter';
import { FieldAuditLogger } from './field-audit-logger.service';
import { LoggerService } from '../../../core/services/logger.service';

describe('FieldPartnersService', () => {
  let service: FieldPartnersService;
  let partnerAdapter: FieldPartnerOnboardingAdapter;
  let taskAdapter: FieldTaskEngineAdapter;
  let auditLogger: FieldAuditLogger;

  const mockPartnerAdapter = {
    createPartnerLead: jest.fn(),
    updatePartnerLead: jest.fn(),
    submitSiteSurvey: jest.fn(),
    submitKycDocs: jest.fn(),
    submitConsent: jest.fn(),
    submitReadiness: jest.fn(),
    listPartners: jest.fn(),
    getPartner: jest.fn(),
    createUnplannedVisit: jest.fn(),
    submitIdentity: jest.fn(),
    createStore: jest.fn(),
    updateStore: jest.fn(),
    getStore: jest.fn(),
    setZones: jest.fn(),
    setDeliveryModes: jest.fn(),
    setCommission: jest.fn(),
    setBankDetails: jest.fn(),
    inviteManager: jest.fn(),
    submitForReview: jest.fn(),
    approvePartner: jest.fn(),
    rejectPartner: jest.fn(),
  };

  const mockTaskAdapter = {
    createFollowupTask: jest.fn(),
  };

  const mockAuditLogger = {
    log: jest.fn(),
  };

  const mockLogger = {
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FieldPartnersService,
        {
          provide: FieldPartnerOnboardingAdapter,
          useValue: mockPartnerAdapter,
        },
        {
          provide: FieldTaskEngineAdapter,
          useValue: mockTaskAdapter,
        },
        {
          provide: FieldAuditLogger,
          useValue: mockAuditLogger,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<FieldPartnersService>(FieldPartnersService);
    partnerAdapter = module.get<FieldPartnerOnboardingAdapter>(
      FieldPartnerOnboardingAdapter,
    );
    taskAdapter = module.get<FieldTaskEngineAdapter>(FieldTaskEngineAdapter);
    auditLogger = module.get<FieldAuditLogger>(FieldAuditLogger);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createPartnerLead', () => {
    it('should create a partner lead and log audit', async () => {
      const dto = {
        legal_name: 'Test Company',
        trade_name: 'Test Store',
        category: 'retail',
        address: 'Test Address',
        latitude: 15.3694,
        longitude: 44.1910,
        contacts: [],
      };
      const expected = { id: 'partner-123' };

      mockPartnerAdapter.createPartnerLead.mockResolvedValue(expected);

      const result = await service.createPartnerLead(
        'agent-123',
        dto,
        'idempotency-key-123',
      );

      expect(result).toEqual(expected);
      expect(partnerAdapter.createPartnerLead).toHaveBeenCalled();
      expect(auditLogger.log).toHaveBeenCalledWith(
        expect.objectContaining({
          entityType: 'partner',
          entityId: 'partner-123',
          action: 'create_lead',
          userId: 'agent-123',
        }),
      );
    });
  });

  describe('submitIdentity', () => {
    it('should submit identity and log audit', async () => {
      const dto = {
        legal_name: 'Test Company',
        crn: '123456789',
        owner_name: 'Owner Name',
        owner_id: '987654321',
      };
      const expected = { success: true };

      mockPartnerAdapter.submitIdentity.mockResolvedValue(expected);

      const result = await service.submitIdentity(
        'partner-123',
        'agent-123',
        dto,
        'idempotency-key-123',
      );

      expect(result).toEqual(expected);
      expect(partnerAdapter.submitIdentity).toHaveBeenCalled();
      expect(auditLogger.log).toHaveBeenCalledWith(
        expect.objectContaining({
          entityType: 'partner',
          entityId: 'partner-123',
          action: 'submit_identity',
          userId: 'agent-123',
        }),
      );
    });
  });

  describe('createStore', () => {
    it('should create a store and log audit', async () => {
      const dto = {
        name: 'Test Store',
        address: 'Test Address',
        latitude: 15.3694,
        longitude: 44.1910,
      };
      const expected = { id: 'store-123' };

      mockPartnerAdapter.createStore.mockResolvedValue(expected);

      const result = await service.createStore(
        'partner-123',
        'agent-123',
        dto,
        'idempotency-key-123',
      );

      expect(result).toEqual(expected);
      expect(partnerAdapter.createStore).toHaveBeenCalled();
      expect(auditLogger.log).toHaveBeenCalledWith(
        expect.objectContaining({
          entityType: 'store',
          entityId: 'store-123',
          action: 'create_store',
          userId: 'agent-123',
        }),
      );
    });
  });

  describe('getPartner', () => {
    it('should return partner if found', async () => {
      const expected = { id: 'partner-123', name: 'Test Partner' };

      mockPartnerAdapter.getPartner.mockResolvedValue(expected);

      const result = await service.getPartner('partner-123', 'agent-123');

      expect(result).toEqual(expected);
      expect(partnerAdapter.getPartner).toHaveBeenCalledWith(
        'partner-123',
        'agent-123',
      );
    });

    it('should throw NotFoundException if partner not found', async () => {
      mockPartnerAdapter.getPartner.mockResolvedValue(null);

      await expect(
        service.getPartner('partner-123', 'agent-123'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('approvePartner', () => {
    it('should approve partner and log audit', async () => {
      const expected = { success: true, status: 'approved' };

      mockPartnerAdapter.approvePartner.mockResolvedValue(expected);

      const result = await service.approvePartner(
        'partner-123',
        'agent-123',
        'idempotency-key-123',
      );

      expect(result).toEqual(expected);
      expect(partnerAdapter.approvePartner).toHaveBeenCalled();
      expect(auditLogger.log).toHaveBeenCalledWith(
        expect.objectContaining({
          entityType: 'partner',
          entityId: 'partner-123',
          action: 'approve_partner',
          userId: 'agent-123',
        }),
      );
    });
  });

  describe('rejectPartner', () => {
    it('should reject partner and log audit', async () => {
      const dto = {
        reason: 'Incomplete documentation',
        notes: 'Missing CRN certificate',
      };
      const expected = { success: true, status: 'rejected' };

      mockPartnerAdapter.rejectPartner.mockResolvedValue(expected);

      const result = await service.rejectPartner(
        'partner-123',
        'agent-123',
        dto,
        'idempotency-key-123',
      );

      expect(result).toEqual(expected);
      expect(partnerAdapter.rejectPartner).toHaveBeenCalled();
      expect(auditLogger.log).toHaveBeenCalledWith(
        expect.objectContaining({
          entityType: 'partner',
          entityId: 'partner-123',
          action: 'reject_partner',
          userId: 'agent-123',
          metadata: expect.objectContaining({
            reason: 'Incomplete documentation',
          }),
        }),
      );
    });
  });
});

