import { Test, TestingModule } from '@nestjs/testing';
import { AuditLogService } from './audit-log.service';
import { AuditLogRepository } from '../repositories/audit-log.repository';
import { AuditLogEntity, AuditAction, AuditEntityType } from '../entities/audit-log.entity';

describe('AuditLogService', () => {
  let service: AuditLogService;
  let auditLogRepository: jest.Mocked<AuditLogRepository>;

  beforeEach(async () => {
    const mockAuditLogRepository = {
      create: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditLogService,
        {
          provide: AuditLogRepository,
          useValue: mockAuditLogRepository,
        },
      ],
    }).compile();

    service = module.get<AuditLogService>(AuditLogService);
    auditLogRepository = module.get(AuditLogRepository);
  });

  describe('log', () => {
    it('should create audit log successfully', async () => {
      const saved = new AuditLogEntity();
      saved.id = 'log-1';
      auditLogRepository.create.mockResolvedValue(saved);

      await service.log({
        entityType: AuditEntityType.LISTING,
        entityId: 'listing-1',
        action: AuditAction.CREATE,
        userId: 'user-1',
        userEmail: 'user@test.com',
      });

      expect(auditLogRepository.create).toHaveBeenCalled();
      const callArgs = auditLogRepository.create.mock.calls[0][0];
      expect(callArgs.entity_type).toBe(AuditEntityType.LISTING);
      expect(callArgs.entity_id).toBe('listing-1');
      expect(callArgs.action).toBe(AuditAction.CREATE);
    });
  });
});
