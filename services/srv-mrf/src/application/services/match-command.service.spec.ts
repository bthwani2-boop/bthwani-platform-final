import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { MatchCommandService } from './match-command.service';
import { ReportRepository } from '../../infrastructure/repositories/report.repository';
import { MatchRepository } from '../../infrastructure/repositories/match.repository';
import { LoggerService } from '@core/services/logger.service';
import { MrfNotificationAdapter } from '../../infrastructure/adapters/mrf-notification.adapter';
import { MrfAuditLogger } from './mrf-audit-logger.service';
import { MatchEntity, MatchStatus } from '../../infrastructure/entities/match.entity';
import {
  ReportEntity,
  ReportType,
  ReportStatus,
} from '../../infrastructure/entities/report.entity';
import { RespondMatchDto } from '../../interfaces/dto/matches/respond-match.dto';

describe('MatchCommandService', () => {
  let service: MatchCommandService;
  let reportRepository: jest.Mocked<ReportRepository>;
  let matchRepository: jest.Mocked<MatchRepository>;
  let logger: jest.Mocked<LoggerService>;
  let notificationAdapter: jest.Mocked<MrfNotificationAdapter>;
  let auditLogger: jest.Mocked<MrfAuditLogger>;

  const mockMatch: MatchEntity = {
    id: 'match-1',
    lost_report_id: 'lost-1',
    found_report_id: 'found-1',
    status: MatchStatus.PENDING,
    created_at: new Date(),
  } as MatchEntity;

  const mockLostReport: ReportEntity = {
    id: 'lost-1',
    user_id: 'user-1',
    type: ReportType.LOST,
    status: ReportStatus.PENDING,
  } as ReportEntity;

  const mockFoundReport: ReportEntity = {
    id: 'found-1',
    user_id: 'user-2',
    type: ReportType.FOUND,
    status: ReportStatus.PENDING,
  } as ReportEntity;

  beforeEach(async () => {
    const mockReportRepository = {
      findOne: jest.fn(),
      update: jest.fn(),
    };

    const mockMatchRepository = {
      findOne: jest.fn(),
      update: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
    };

    const mockNotificationAdapter = {
      notifyMatchAccepted: jest.fn(),
      notifyMatchRejected: jest.fn(),
    };

    const mockAuditLogger = {
      log: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MatchCommandService,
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

    service = module.get<MatchCommandService>(MatchCommandService);
    reportRepository = module.get(ReportRepository);
    matchRepository = module.get(MatchRepository);
    logger = module.get(LoggerService);
    notificationAdapter = module.get(MrfNotificationAdapter);
    auditLogger = module.get(MrfAuditLogger);
  });

  describe('respondToMatch', () => {
    it('should accept match successfully', async () => {
      matchRepository.findOne.mockResolvedValue(mockMatch);
      reportRepository.findOne
        .mockResolvedValueOnce(mockLostReport)
        .mockResolvedValueOnce(mockFoundReport);
      matchRepository.update.mockResolvedValue(mockMatch);
      reportRepository.update.mockResolvedValue(mockLostReport);

      const respondDto: RespondMatchDto = { response: MatchStatus.ACCEPTED };

      const result = await service.respondToMatch('match-1', 'user-1', respondDto);

      expect(result.status).toBe(MatchStatus.ACCEPTED);
      expect(matchRepository.update).toHaveBeenCalled();
      expect(notificationAdapter.notifyMatchAccepted).toHaveBeenCalled();
      expect(auditLogger.log).toHaveBeenCalled();
    });

    it('should throw NotFoundException when match not found', async () => {
      matchRepository.findOne.mockResolvedValue(null);

      const respondDto: RespondMatchDto = { response: MatchStatus.ACCEPTED };

      await expect(service.respondToMatch('match-1', 'user-1', respondDto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException when user does not own match', async () => {
      matchRepository.findOne.mockResolvedValue(mockMatch);
      reportRepository.findOne
        .mockResolvedValueOnce(mockLostReport)
        .mockResolvedValueOnce(mockFoundReport);

      const respondDto: RespondMatchDto = { response: MatchStatus.ACCEPTED };

      await expect(service.respondToMatch('match-1', 'other-user', respondDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});
