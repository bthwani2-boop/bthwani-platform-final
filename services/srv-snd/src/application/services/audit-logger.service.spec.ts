import { Test, TestingModule } from '@nestjs/testing';
import { SndAuditLogger } from './audit-logger.service';
import { SndAuditLogRepository } from '../repositories/snd-audit-log.repository';
import { LoggerService } from '@core/services/logger.service';
import { SndAuditLogEntity } from '../../infrastructure/entities/snd-audit-log.entity';

describe('SndAuditLogger', () => {
  let service: SndAuditLogger;
  let auditLogRepository: jest.Mocked<SndAuditLogRepository>;
  let logger: jest.Mocked<LoggerService>;

  beforeEach(async () => {
    const mockAuditLogRepository = {
      create: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SndAuditLogger,
        {
          provide: SndAuditLogRepository,
          useValue: mockAuditLogRepository,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<SndAuditLogger>(SndAuditLogger);
    auditLogRepository = module.get(SndAuditLogRepository);
    logger = module.get(LoggerService);
  });

  describe('log', () => {
    it('should create audit log successfully', async () => {
      const saved = new SndAuditLogEntity();
      saved.id = 'log-1';
      auditLogRepository.create.mockResolvedValue(saved);

      await service.log({
        entityType: 'request',
        entityId: 'request-1',
        action: 'create',
        userId: 'user-1',
      });

      expect(auditLogRepository.create).toHaveBeenCalled();
      const callArgs = auditLogRepository.create.mock.calls[0][0];
      expect(callArgs.entity_type).toBe('request');
      expect(callArgs.entity_id).toBe('request-1');
      expect(callArgs.action).toBe('create');
      expect(callArgs.user_id).toBe('user-1');
    });

    it('should handle old and new values', async () => {
      auditLogRepository.create.mockResolvedValue(new SndAuditLogEntity());

      await service.log({
        entityType: 'request',
        entityId: 'request-1',
        action: 'update',
        userId: 'user-1',
        oldValues: { status: 'pending' },
        newValues: { status: 'completed' },
      });

      const callArgs = auditLogRepository.create.mock.calls[0][0];
      expect(callArgs.old_values).toEqual({ status: 'pending' });
      expect(callArgs.new_values).toEqual({ status: 'completed' });
    });

    it('should handle errors gracefully', async () => {
      auditLogRepository.create.mockRejectedValue(new Error('Database error'));

      await service.log({
        entityType: 'request',
        entityId: 'request-1',
        action: 'create',
        userId: 'user-1',
      });

      expect(logger.error).toHaveBeenCalled();
    });
  });
});
