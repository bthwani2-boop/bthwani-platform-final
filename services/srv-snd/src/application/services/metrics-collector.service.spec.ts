import { Test, TestingModule } from '@nestjs/testing';
import { SndMetricsCollectorService } from './metrics-collector.service';
import { SndRequestRepository } from '../repositories/request.repository';
import { SndAuditLogRepository } from '../repositories/snd-audit-log.repository';
import { LoggerService } from '@core/services/logger.service';
import { SndRequestStatus, SndRequestType } from '../../infrastructure/entities/request.entity';

describe('SndMetricsCollectorService', () => {
  let service: SndMetricsCollectorService;
  let requestRepository: jest.Mocked<SndRequestRepository>;
  let auditLogRepository: jest.Mocked<SndAuditLogRepository>;
  let logger: jest.Mocked<LoggerService>;

  beforeEach(async () => {
    const mockRequestRepository = {
      findByStatus: jest.fn(),
      countByType: jest.fn(),
      countByStatus: jest.fn(),
    };

    const mockAuditLogRepository = {
      findByAction: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SndMetricsCollectorService,
        {
          provide: SndRequestRepository,
          useValue: mockRequestRepository,
        },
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

    service = module.get<SndMetricsCollectorService>(SndMetricsCollectorService);
    requestRepository = module.get(SndRequestRepository);
    auditLogRepository = module.get(SndAuditLogRepository);
    logger = module.get(LoggerService);
  });

  describe('getKPIs', () => {
    it('should calculate KPIs correctly', async () => {
      const completedRequest = {
        id: 'request-1',
        status: SndRequestStatus.COMPLETED,
        resolution_time_minutes: 30,
      };
      const cancelledRequest = {
        id: 'request-2',
        status: SndRequestStatus.CANCELLED,
      };

      requestRepository.findByStatus.mockResolvedValue([completedRequest, cancelledRequest] as any);
      requestRepository.countByType.mockResolvedValue(2);
      requestRepository.countByStatus.mockResolvedValue(1);
      auditLogRepository.findByAction.mockResolvedValue([]);

      const result = await service.getKPIs();

      expect(result.requests_total).toBe(2);
      expect(result.requests_specialized_count).toBe(2);
      expect(result.requests_by_status).toBeDefined();
    });

    it('should calculate average resolution time', async () => {
      const requests = [
        { id: 'r1', status: SndRequestStatus.COMPLETED, resolution_time_minutes: 30 },
        { id: 'r2', status: SndRequestStatus.COMPLETED, resolution_time_minutes: 60 },
      ];

      requestRepository.findByStatus.mockResolvedValue(requests as any);
      requestRepository.countByType.mockResolvedValue(2);
      requestRepository.countByStatus.mockResolvedValue(2);
      auditLogRepository.findByAction.mockResolvedValue([]);

      const result = await service.getKPIs();

      expect(result.avg_resolution_time_minutes).toBe(45);
    });

    it('should calculate SLA compliance rate', async () => {
      const requests = [
        { id: 'r1', status: SndRequestStatus.COMPLETED },
        { id: 'r2', status: SndRequestStatus.PENDING },
      ];

      requestRepository.findByStatus.mockResolvedValue(requests as any);
      requestRepository.countByType.mockResolvedValue(2);
      requestRepository.countByStatus.mockResolvedValue(1);
      auditLogRepository.findByAction.mockResolvedValue([]);

      const result = await service.getKPIs();

      expect(result.sla_compliance_rate).toBe(50);
    });
  });
});
