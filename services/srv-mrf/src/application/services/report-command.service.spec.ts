import { Test, TestingModule } from '@nestjs/testing';
import { ReportCommandService } from './report-command.service';
import { ReportRepository } from '../../infrastructure/repositories/report.repository';
import { MatchingService } from './matching.service';
import { LoggerService } from '@core/services/logger.service';
import { MrfAuditLogger } from './mrf-audit-logger.service';
import {
  ReportEntity,
  ReportType,
  ReportStatus,
} from '../../infrastructure/entities/report.entity';
import { CreateReportDto } from '../../interfaces/dto/reports/create-report.dto';

describe('ReportCommandService', () => {
  let service: ReportCommandService;
  let reportRepository: jest.Mocked<ReportRepository>;
  let matchingService: jest.Mocked<MatchingService>;
  let logger: jest.Mocked<LoggerService>;
  let auditLogger: jest.Mocked<MrfAuditLogger>;

  beforeEach(async () => {
    const mockReportRepository = {
      findByIdempotencyKey: jest.fn(),
      create: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
    };

    const mockMatchingService = {
      findMatches: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
    };

    const mockAuditLogger = {
      log: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportCommandService,
        {
          provide: ReportRepository,
          useValue: mockReportRepository,
        },
        {
          provide: MatchingService,
          useValue: mockMatchingService,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
        {
          provide: MrfAuditLogger,
          useValue: mockAuditLogger,
        },
      ],
    }).compile();

    service = module.get<ReportCommandService>(ReportCommandService);
    reportRepository = module.get(ReportRepository);
    matchingService = module.get(MatchingService);
    logger = module.get(LoggerService);
    auditLogger = module.get(MrfAuditLogger);
  });

  describe('createReport', () => {
    const createDto: CreateReportDto = {
      type: ReportType.LOST,
      item_description: 'Lost item',
      idempotency_key: 'key-1',
    };

    it('should return existing report if idempotency key exists', async () => {
      const existing = new ReportEntity();
      existing.id = 'report-1';
      reportRepository.findByIdempotencyKey.mockResolvedValue(existing);

      const result = await service.createReport('user-1', createDto);

      expect(result).toEqual(existing);
      expect(reportRepository.create).not.toHaveBeenCalled();
    });

    it('should create report successfully', async () => {
      reportRepository.findByIdempotencyKey.mockResolvedValue(null);

      const saved = new ReportEntity();
      saved.id = 'report-1';
      saved.status = ReportStatus.PENDING;
      reportRepository.create.mockResolvedValue(saved);

      const result = await service.createReport('user-1', createDto);

      expect(result).toEqual(saved);
      expect(reportRepository.create).toHaveBeenCalled();
      expect(matchingService.findMatches).toHaveBeenCalled();
      expect(auditLogger.log).toHaveBeenCalled();
    });
  });
});
