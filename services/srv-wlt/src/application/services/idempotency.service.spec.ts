import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IdempotencyService } from './idempotency.service';
import { IdempotencyRepository } from '../../infrastructure/repositories/idempotency.repository';
import { LoggerService } from '@core/services/logger.service';
import { IdempotencyEntity } from '../../infrastructure/entities/idempotency.entity';

describe('IdempotencyService', () => {
  let service: IdempotencyService;
  let configService: jest.Mocked<ConfigService>;
  let idempotencyRepository: jest.Mocked<IdempotencyRepository>;
  let logger: jest.Mocked<LoggerService>;

  beforeEach(async () => {
    const mockConfigService = {
      get: jest.fn((key: string, defaultValue?: number) => {
        if (key === 'VAR_IDEMPOTENCY_TTL_HOURS') return 24;
        return defaultValue || 24;
      }),
    };

    const mockIdempotencyRepository = {
      findByKey: jest.fn(),
      create: jest.fn(),
      deleteExpired: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        IdempotencyService,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: IdempotencyRepository,
          useValue: mockIdempotencyRepository,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<IdempotencyService>(IdempotencyService);
    configService = module.get(ConfigService);
    idempotencyRepository = module.get(IdempotencyRepository);
    logger = module.get(LoggerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('checkIdempotency', () => {
    it('should return null when key not found', async () => {
      const request = {
        idempotencyKey: 'key_123',
        operation: 'create',
      };

      idempotencyRepository.findByKey.mockResolvedValue(null);

      const result = await service.checkIdempotency(request);

      expect(result).toBeNull();
    });

    it('should return existing entity when key found and valid', async () => {
      const request = {
        idempotencyKey: 'key_123',
        operation: 'create',
        requestBody: { amount: 10000 },
      };

      const existing = new IdempotencyEntity();
      existing.idempotency_key = 'key_123';
      existing.operation = 'create';
      existing.request_hash = 'hash_123';
      existing.expires_at = new Date(Date.now() + 3600000);

      idempotencyRepository.findByKey.mockResolvedValue(existing);

      (service as any).computeRequestHash = jest.fn().mockReturnValue('hash_123');

      const result = await service.checkIdempotency(request);

      expect(result).toEqual(existing);
      expect(logger.log).toHaveBeenCalledWith('Idempotency hit', {
        idempotencyKey: 'key_123',
        operation: 'create',
      });
    });

    it('should throw ConflictException when operation mismatch', async () => {
      const request = {
        idempotencyKey: 'key_123',
        operation: 'create',
      };

      const existing = new IdempotencyEntity();
      existing.idempotency_key = 'key_123';
      existing.operation = 'update';

      idempotencyRepository.findByKey.mockResolvedValue(existing);

      await expect(service.checkIdempotency(request)).rejects.toThrow(ConflictException);
    });

    it('should return null when expired', async () => {
      const request = {
        idempotencyKey: 'key_123',
        operation: 'create',
      };

      const existing = new IdempotencyEntity();
      existing.idempotency_key = 'key_123';
      existing.operation = 'create';
      existing.expires_at = new Date(Date.now() - 3600000);

      idempotencyRepository.findByKey.mockResolvedValue(existing);

      const result = await service.checkIdempotency(request);

      expect(result).toBeNull();
    });
  });

  describe('storeIdempotency', () => {
    it('should store idempotency successfully', async () => {
      const request = {
        idempotencyKey: 'key_123',
        operation: 'create',
        requestBody: { amount: 10000 },
        response: { id: 'result_123' },
        statusCode: 201,
      };

      idempotencyRepository.findByKey.mockResolvedValue(null);

      const created = new IdempotencyEntity();
      created.idempotency_key = 'key_123';
      created.operation = 'create';

      idempotencyRepository.create.mockResolvedValue(created);

      (service as any).computeRequestHash = jest.fn().mockReturnValue('hash_123');

      const result = await service.storeIdempotency(request);

      expect(result).toEqual(created);
      expect(idempotencyRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          idempotency_key: 'key_123',
          operation: 'create',
          request_hash: 'hash_123',
          response: request.response,
          status_code: 201,
        }),
      );
      expect(logger.log).toHaveBeenCalledWith('Idempotency stored', expect.any(Object));
    });

    it('should return existing entity when key already exists', async () => {
      const request = {
        idempotencyKey: 'key_123',
        operation: 'create',
      };

      const existing = new IdempotencyEntity();
      existing.idempotency_key = 'key_123';

      idempotencyRepository.findByKey.mockResolvedValue(existing);

      const result = await service.storeIdempotency(request);

      expect(result).toEqual(existing);
      expect(idempotencyRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('cleanupExpired', () => {
    it('should cleanup expired idempotency keys', async () => {
      idempotencyRepository.deleteExpired.mockResolvedValue(5);

      const result = await service.cleanupExpired();

      expect(result).toBe(5);
      expect(idempotencyRepository.deleteExpired).toHaveBeenCalled();
    });
  });
});

