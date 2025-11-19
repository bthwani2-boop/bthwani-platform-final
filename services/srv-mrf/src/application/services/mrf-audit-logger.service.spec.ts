import { Test, TestingModule } from '@nestjs/testing';
import { MrfAuditLogger } from './mrf-audit-logger.service';
import { MrfAuditLogRepository } from '../../infrastructure/repositories/mrf-audit-log.repository';
import {
  MrfAuditLogEntity,
  MrfAuditEntityType,
  MrfAuditAction,
} from '../../infrastructure/entities/mrf-audit-log.entity';
import { Request } from 'express';

describe('MrfAuditLogger', () => {
  let service: MrfAuditLogger;
  let auditLogRepository: jest.Mocked<MrfAuditLogRepository>;

  beforeEach(async () => {
    const mockAuditLogRepository = {
      create: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MrfAuditLogger,
        {
          provide: MrfAuditLogRepository,
          useValue: mockAuditLogRepository,
        },
      ],
    }).compile();

    service = module.get<MrfAuditLogger>(MrfAuditLogger);
    auditLogRepository = module.get(MrfAuditLogRepository);
  });

  describe('log', () => {
    it('should create audit log with basic fields', async () => {
      const saved = new MrfAuditLogEntity();
      saved.id = 'log-1';
      auditLogRepository.create.mockResolvedValue(saved);

      const result = await service.log({
        entityType: MrfAuditEntityType.REPORT,
        entityId: 'report-1',
        action: MrfAuditAction.CREATE_REPORT,
        userId: 'user-1',
      });

      expect(result).toEqual(saved);
      expect(auditLogRepository.create).toHaveBeenCalled();
      const callArgs = auditLogRepository.create.mock.calls[0][0];
      expect(callArgs.entity_type).toBe(MrfAuditEntityType.REPORT);
      expect(callArgs.entity_id).toBe('report-1');
      expect(callArgs.action).toBe(MrfAuditAction.CREATE_REPORT);
      expect(callArgs.user_id).toBe('user-1');
    });

    it('should sanitize phone numbers in values', async () => {
      const saved = new MrfAuditLogEntity();
      auditLogRepository.create.mockResolvedValue(saved);

      await service.log({
        entityType: MrfAuditEntityType.REPORT,
        entityId: 'report-1',
        action: MrfAuditAction.CREATE_REPORT,
        newValues: {
          contact_phone: '+967123456789',
          name: 'Test',
        },
      });

      const callArgs = auditLogRepository.create.mock.calls[0][0];
      expect(callArgs.new_values.contact_phone).toContain('***');
      expect(callArgs.new_values.name).toBe('Test');
    });

    it('should include request metadata when provided', async () => {
      const saved = new MrfAuditLogEntity();
      auditLogRepository.create.mockResolvedValue(saved);

      const mockRequest = {
        ip: '127.0.0.1',
        headers: {
          'user-agent': 'test-agent',
          'x-request-id': 'trace-1',
        },
        method: 'POST',
        path: '/api/mrf/reports',
        query: { param: 'value' },
      } as unknown as Request;

      await service.log({
        entityType: MrfAuditEntityType.REPORT,
        entityId: 'report-1',
        action: MrfAuditAction.CREATE_REPORT,
        request: mockRequest,
      });

      const callArgs = auditLogRepository.create.mock.calls[0][0];
      expect(callArgs.ip_address).toBe('127.0.0.1');
      expect(callArgs.user_agent).toBe('test-agent');
      expect(callArgs.trace_id).toBe('trace-1');
      expect(callArgs.request_metadata).toBeDefined();
    });
  });
});
