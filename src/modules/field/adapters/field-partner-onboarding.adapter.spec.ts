import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { of, throwError } from 'rxjs';
import { FieldPartnerOnboardingAdapter } from './field-partner-onboarding.adapter';
import { LoggerService } from '../../../core/services/logger.service';

describe('FieldPartnerOnboardingAdapter', () => {
  let adapter: FieldPartnerOnboardingAdapter;
  let httpService: HttpService;
  let configService: ConfigService;

  const mockHttpService = {
    post: jest.fn(),
    get: jest.fn(),
    patch: jest.fn(),
    put: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn((key: string) => {
      if (key === 'DSH_SERVICE_URL') return 'http://localhost:3001';
      if (key === 'VAR_SVC_DSH_URL') return undefined;
      return undefined;
    }),
  };

  const mockLogger = {
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FieldPartnerOnboardingAdapter,
        {
          provide: HttpService,
          useValue: mockHttpService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    adapter = module.get<FieldPartnerOnboardingAdapter>(
      FieldPartnerOnboardingAdapter,
    );
    httpService = module.get<HttpService>(HttpService);
    configService = module.get<ConfigService>(ConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(adapter).toBeDefined();
  });

  describe('createPartnerLead', () => {
    it('should call DSH service with correct endpoint', async () => {
      const data = {
        legal_name: 'Test Company',
        trade_name: 'Test Store',
        category: 'retail',
        address: 'Test Address',
        latitude: 15.3694,
        longitude: 44.1910,
        contacts: [],
      };
      const expected = { id: 'partner-123' };

      mockHttpService.post.mockReturnValue(
        of({ data: expected, status: 201 }),
      );

      const result = await adapter.createPartnerLead(
        data,
        'agent-123',
        'idempotency-key-123',
      );

      expect(result).toEqual(expected);
      expect(mockHttpService.post).toHaveBeenCalledWith(
        'http://localhost:3001/api/dls/partners/intake',
        expect.objectContaining({
          ...data,
          created_by: 'agent-123',
        }),
        expect.objectContaining({
          headers: { 'idempotency-key': 'idempotency-key-123' },
        }),
      );
    });

    it('should handle errors', async () => {
      const data = {
        legal_name: 'Test Company',
        trade_name: 'Test Store',
        category: 'retail',
        address: 'Test Address',
        latitude: 15.3694,
        longitude: 44.1910,
        contacts: [],
      };

      mockHttpService.post.mockReturnValue(
        throwError(() => new Error('Network error')),
      );

      await expect(
        adapter.createPartnerLead(data, 'agent-123', 'idempotency-key-123'),
      ).rejects.toThrow();
      expect(mockLogger.error).toHaveBeenCalled();
    });
  });

  describe('submitIdentity', () => {
    it('should call DSH service with correct endpoint', async () => {
      const data = {
        legal_name: 'Test Company',
        crn: '123456789',
        owner_name: 'Owner Name',
        owner_id: '987654321',
      };
      const expected = { success: true };

      mockHttpService.post.mockReturnValue(
        of({ data: expected, status: 200 }),
      );

      const result = await adapter.submitIdentity(
        'partner-123',
        data,
        'agent-123',
        'idempotency-key-123',
      );

      expect(result).toEqual(expected);
      expect(mockHttpService.post).toHaveBeenCalledWith(
        'http://localhost:3001/api/dls/partners/partner-123/identity',
        expect.objectContaining({
          ...data,
          submitted_by: 'agent-123',
        }),
        expect.objectContaining({
          headers: { 'idempotency-key': 'idempotency-key-123' },
        }),
      );
    });
  });

  describe('createStore', () => {
    it('should call DSH service with correct endpoint', async () => {
      const data = {
        name: 'Test Store',
        address: 'Test Address',
        latitude: 15.3694,
        longitude: 44.1910,
      };
      const expected = { id: 'store-123' };

      mockHttpService.post.mockReturnValue(
        of({ data: expected, status: 201 }),
      );

      const result = await adapter.createStore(
        'partner-123',
        data,
        'agent-123',
        'idempotency-key-123',
      );

      expect(result).toEqual(expected);
      expect(mockHttpService.post).toHaveBeenCalledWith(
        'http://localhost:3001/api/dls/partners/partner-123/stores',
        expect.objectContaining({
          ...data,
          created_by: 'agent-123',
        }),
        expect.objectContaining({
          headers: { 'idempotency-key': 'idempotency-key-123' },
        }),
      );
    });
  });

  describe('setZones', () => {
    it('should call DSH service with correct endpoint', async () => {
      const data = {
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

      mockHttpService.put.mockReturnValue(
        of({ data: expected, status: 200 }),
      );

      const result = await adapter.setZones(
        'store-123',
        data,
        'agent-123',
        'idempotency-key-123',
      );

      expect(result).toEqual(expected);
      expect(mockHttpService.put).toHaveBeenCalledWith(
        'http://localhost:3001/api/dls/stores/store-123/zones',
        expect.objectContaining({
          ...data,
          updated_by: 'agent-123',
        }),
        expect.objectContaining({
          headers: { 'idempotency-key': 'idempotency-key-123' },
        }),
      );
    });
  });

  describe('approvePartner', () => {
    it('should call DSH service with correct endpoint', async () => {
      const expected = { success: true, status: 'approved' };

      mockHttpService.post.mockReturnValue(
        of({ data: expected, status: 200 }),
      );

      const result = await adapter.approvePartner(
        'partner-123',
        'agent-123',
        'idempotency-key-123',
      );

      expect(result).toEqual(expected);
      expect(mockHttpService.post).toHaveBeenCalledWith(
        'http://localhost:3001/api/dls/partners/partner-123/approve',
        expect.objectContaining({
          approved_by: 'agent-123',
        }),
        expect.objectContaining({
          headers: { 'idempotency-key': 'idempotency-key-123' },
        }),
      );
    });
  });
});

