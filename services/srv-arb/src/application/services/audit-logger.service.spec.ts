import { Test, TestingModule } from '@nestjs/testing';
import { ArbAuditLogger } from './audit-logger.service';
import { ArbAuditLogRepository } from '../../infrastructure/repositories/arb-audit-log.repository';
import {
  ArbAuditLogEntity,
  ArbAuditEntityType,
  ArbAuditAction,
} from '../../infrastructure/entities/arb-audit-log.entity';
import { Request } from 'express';

describe('ArbAuditLogger', () => {
  let service: ArbAuditLogger;
  let auditLogRepository: jest.Mocked<ArbAuditLogRepository>;

  beforeEach(async () => {
    const mockAuditLogRepository = {
      create: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ArbAuditLogger,
        {
          provide: ArbAuditLogRepository,
          useValue: mockAuditLogRepository,
        },
      ],
    }).compile();

    service = module.get<ArbAuditLogger>(ArbAuditLogger);
    auditLogRepository = module.get(ArbAuditLogRepository);
  });

  describe('log', () => {
    it('should create audit log with basic fields', async () => {
      const saved = new ArbAuditLogEntity();
      saved.id = 'log-1';
      auditLogRepository.create.mockResolvedValue(saved);

      const result = await service.log({
        entityType: ArbAuditEntityType.BOOKING,
        entityId: 'booking-1',
        action: ArbAuditAction.CREATE,
        userId: 'user-1',
      });

      expect(result).toEqual(saved);
      expect(auditLogRepository.create).toHaveBeenCalled();
      const callArgs = auditLogRepository.create.mock.calls[0][0];
      expect(callArgs.entity_type).toBe(ArbAuditEntityType.BOOKING);
      expect(callArgs.entity_id).toBe('booking-1');
      expect(callArgs.action).toBe(ArbAuditAction.CREATE);
      expect(callArgs.user_id).toBe('user-1');
    });

    it('should sanitize phone numbers in values', async () => {
      const saved = new ArbAuditLogEntity();
      auditLogRepository.create.mockResolvedValue(saved);

      await service.log({
        entityType: ArbAuditEntityType.BOOKING,
        entityId: 'booking-1',
        action: ArbAuditAction.CREATE,
        newValues: {
          phone: '+967123456789',
          name: 'Test',
        },
      });

      const callArgs = auditLogRepository.create.mock.calls[0][0];
      expect(callArgs.new_values.phone).toContain('***');
      expect(callArgs.new_values.name).toBe('Test');
    });

    it('should mask secret fields', async () => {
      const saved = new ArbAuditLogEntity();
      auditLogRepository.create.mockResolvedValue(saved);

      await service.log({
        entityType: ArbAuditEntityType.BOOKING,
        entityId: 'booking-1',
        action: ArbAuditAction.CREATE,
        newValues: {
          password: 'secret123',
          api_key: 'key123',
          normal_field: 'value',
        },
      });

      const callArgs = auditLogRepository.create.mock.calls[0][0];
      expect(callArgs.new_values.password).toBe('***');
      expect(callArgs.new_values.api_key).toBe('***');
      expect(callArgs.new_values.normal_field).toBe('value');
    });

    it('should include request metadata when provided', async () => {
      const saved = new ArbAuditLogEntity();
      auditLogRepository.create.mockResolvedValue(saved);

      const mockRequest = {
        ip: '127.0.0.1',
        headers: {
          'user-agent': 'test-agent',
          'x-request-id': 'trace-1',
        },
        method: 'POST',
        path: '/api/arb/bookings',
        query: { param: 'value' },
      } as unknown as Request;

      await service.log({
        entityType: ArbAuditEntityType.BOOKING,
        entityId: 'booking-1',
        action: ArbAuditAction.CREATE,
        request: mockRequest,
      });

      const callArgs = auditLogRepository.create.mock.calls[0][0];
      expect(callArgs.ip_address).toBe('127.0.0.1');
      expect(callArgs.user_agent).toBe('test-agent');
      expect(callArgs.trace_id).toBe('trace-1');
      expect(callArgs.request_metadata).toBeDefined();
    });

    it('should handle old and new values', async () => {
      const saved = new ArbAuditLogEntity();
      auditLogRepository.create.mockResolvedValue(saved);

      await service.log({
        entityType: ArbAuditEntityType.BOOKING,
        entityId: 'booking-1',
        action: ArbAuditAction.UPDATE,
        oldValues: { status: 'pending' },
        newValues: { status: 'confirmed' },
      });

      const callArgs = auditLogRepository.create.mock.calls[0][0];
      expect(callArgs.old_values).toEqual({ status: 'pending' });
      expect(callArgs.new_values).toEqual({ status: 'confirmed' });
    });

    it('should include reason when provided', async () => {
      const saved = new ArbAuditLogEntity();
      auditLogRepository.create.mockResolvedValue(saved);

      await service.log({
        entityType: ArbAuditEntityType.BOOKING,
        entityId: 'booking-1',
        action: ArbAuditAction.CANCEL,
        reason: 'Customer request',
      });

      const callArgs = auditLogRepository.create.mock.calls[0][0];
      expect(callArgs.reason).toBe('Customer request');
    });
  });
});
