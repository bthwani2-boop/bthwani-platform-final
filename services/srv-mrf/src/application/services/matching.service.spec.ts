import { Test, TestingModule } from '@nestjs/testing';
import { MatchingService } from './matching.service';
import { ReportRepository } from '../../infrastructure/repositories/report.repository';
import { MatchRepository } from '../../infrastructure/repositories/match.repository';
import { LoggerService } from '@core/services/logger.service';
import { MrfNotificationAdapter } from '../../infrastructure/adapters/mrf-notification.adapter';
import { MrfAuditLogger } from './mrf-audit-logger.service';
import {
  ReportEntity,
  ReportType,
  ReportStatus,
} from '../../infrastructure/entities/report.entity';
import { MatchEntity, MatchStatus } from '../../infrastructure/entities/match.entity';

describe('MatchingService', () => {
  let service: MatchingService;
  let reportRepository: jest.Mocked<ReportRepository>;
  let matchRepository: jest.Mocked<MatchRepository>;
  let logger: jest.Mocked<LoggerService>;
  let notificationAdapter: jest.Mocked<MrfNotificationAdapter>;
  let auditLogger: jest.Mocked<MrfAuditLogger>;

  beforeEach(async () => {
    const mockReportRepository = {
      findOne: jest.fn(),
      findForMatching: jest.fn(),
    };

    const mockMatchRepository = {
      findByReports: jest.fn(),
      create: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
    };

    const mockNotificationAdapter = {
      notifyMatchCreated: jest.fn(),
    };

    const mockAuditLogger = {
      log: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MatchingService,
        {
          provide: ReportRepository,
          useValue: mockReportRepository,
        },
        {
          provide: MatchRepository,
          useValue: mockMatchRepository,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
        {
          provide: MrfNotificationAdapter,
          useValue: mockNotificationAdapter,
        },
        {
          provide: MrfAuditLogger,
          useValue: mockAuditLogger,
        },
      ],
    }).compile();

    service = module.get<MatchingService>(MatchingService);
    reportRepository = module.get(ReportRepository);
    matchRepository = module.get(MatchRepository);
    logger = module.get(LoggerService);
    notificationAdapter = module.get(MrfNotificationAdapter);
    auditLogger = module.get(MrfAuditLogger);
  });

  describe('findMatches', () => {
    it('should find matches for lost report', async () => {
      const lostReport: ReportEntity = {
        id: 'lost-1',
        type: ReportType.LOST,
        item_description: 'Lost item',
        location: { lat: 15.0, lng: 44.0 },
      } as ReportEntity;

      const foundReport: ReportEntity = {
        id: 'found-1',
        type: ReportType.FOUND,
        item_description: 'Found item',
        location: { lat: 15.1, lng: 44.1 },
      } as ReportEntity;

      reportRepository.findOne.mockResolvedValue(lostReport);
      reportRepository.findForMatching.mockResolvedValue([foundReport]);
      matchRepository.findByReports.mockResolvedValue(null);

      const saved = new MatchEntity();
      saved.id = 'match-1';
      saved.similarity_score = 0.9;
      matchRepository.create.mockResolvedValue(saved);

      const result = await service.findMatches('lost-1');

      expect(result).toBeDefined();
      expect(matchRepository.create).toHaveBeenCalled();
    });

    it('should return empty array when report not found', async () => {
      reportRepository.findOne.mockResolvedValue(null);

      const result = await service.findMatches('report-1');

      expect(result).toEqual([]);
    });
  });
});
