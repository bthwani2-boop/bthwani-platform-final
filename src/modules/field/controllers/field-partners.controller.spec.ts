import { Test, TestingModule } from '@nestjs/testing';
import { FieldPartnersController } from './field-partners.controller';
import { FieldPartnersService } from '../services/field-partners.service';
import { JwtPayload } from '../../../core/strategies/jwt.strategy';

describe('FieldPartnersController', () => {
  let controller: FieldPartnersController;
  let service: FieldPartnersService;

  const mockService = {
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

  const mockUser: JwtPayload = {
    sub: 'agent-123',
    email: 'agent@example.com',
    roles: ['field_agent'],
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FieldPartnersController],
      providers: [
        {
          provide: FieldPartnersService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<FieldPartnersController>(FieldPartnersController);
    service = module.get<FieldPartnersService>(FieldPartnersService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createPartnerLead', () => {
    it('should create a partner lead', async () => {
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

      mockService.createPartnerLead.mockResolvedValue(expected);

      const result = await controller.createPartnerLead(
        dto,
        'idempotency-key-123',
        mockUser,
      );

      expect(result).toEqual(expected);
      expect(service.createPartnerLead).toHaveBeenCalledWith(
        mockUser.sub,
        dto,
        'idempotency-key-123',
      );
    });
  });

  describe('submitIdentity', () => {
    it('should submit partner identity', async () => {
      const dto = {
        legal_name: 'Test Company',
        crn: '123456789',
        owner_name: 'Owner Name',
        owner_id: '987654321',
      };
      const expected = { success: true };

      mockService.submitIdentity.mockResolvedValue(expected);

      const result = await controller.submitIdentity(
        { partner_id: 'partner-123' },
        dto,
        'idempotency-key-123',
        mockUser,
      );

      expect(result).toEqual(expected);
      expect(service.submitIdentity).toHaveBeenCalledWith(
        'partner-123',
        mockUser.sub,
        dto,
        'idempotency-key-123',
      );
    });
  });

  describe('createStore', () => {
    it('should create a store', async () => {
      const dto = {
        name: 'Test Store',
        address: 'Test Address',
        latitude: 15.3694,
        longitude: 44.1910,
      };
      const expected = { id: 'store-123' };

      mockService.createStore.mockResolvedValue(expected);

      const result = await controller.createStore(
        { partner_id: 'partner-123' },
        dto,
        'idempotency-key-123',
        mockUser,
      );

      expect(result).toEqual(expected);
      expect(service.createStore).toHaveBeenCalledWith(
        'partner-123',
        mockUser.sub,
        dto,
        'idempotency-key-123',
      );
    });
  });

  describe('setZones', () => {
    it('should set store zones', async () => {
      const dto = {
        zones: [
          {
            name: 'Zone 1',
            polygon: [
              { latitude: 15.3694, longitude: 44.1910 },
              { latitude: 15.3700, longitude: 44.1920 },
            ],
          },
        ],
      };
      const expected = { success: true };

      mockService.setZones.mockResolvedValue(expected);

      const result = await controller.setZones(
        'store-123',
        dto,
        'idempotency-key-123',
        mockUser,
      );

      expect(result).toEqual(expected);
      expect(service.setZones).toHaveBeenCalledWith(
        'store-123',
        mockUser.sub,
        dto,
        'idempotency-key-123',
      );
    });
  });

  describe('approvePartner', () => {
    it('should approve a partner', async () => {
      const expected = { success: true, status: 'approved' };

      mockService.approvePartner.mockResolvedValue(expected);

      const result = await controller.approvePartner(
        { partner_id: 'partner-123' },
        'idempotency-key-123',
        mockUser,
      );

      expect(result).toEqual(expected);
      expect(service.approvePartner).toHaveBeenCalledWith(
        'partner-123',
        mockUser.sub,
        'idempotency-key-123',
      );
    });
  });

  describe('rejectPartner', () => {
    it('should reject a partner', async () => {
      const dto = {
        reason: 'Incomplete documentation',
        notes: 'Missing CRN certificate',
      };
      const expected = { success: true, status: 'rejected' };

      mockService.rejectPartner.mockResolvedValue(expected);

      const result = await controller.rejectPartner(
        { partner_id: 'partner-123' },
        dto,
        'idempotency-key-123',
        mockUser,
      );

      expect(result).toEqual(expected);
      expect(service.rejectPartner).toHaveBeenCalledWith(
        'partner-123',
        mockUser.sub,
        dto,
        'idempotency-key-123',
      );
    });
  });
});

