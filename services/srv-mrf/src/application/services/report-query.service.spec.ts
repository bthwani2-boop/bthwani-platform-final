import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ReportQueryService } from './report-query.service';
import { ReportRepository } from '../../infrastructure/repositories/report.repository';
import { MatchRepository } from '../../infrastructure/repositories/match.repository';
import {
  ReportEntity,
  ReportType,
  ReportStatus,
} from '../../infrastructure/entities/report.entity';
import { ListReportsDto } from '../../interfaces/dto/reports/list-reports.dto';

describe('ReportQueryService', () => {
  let service: ReportQueryService;
  let reportRepository: jest.Mocked<ReportRepository>;
  let matchRepository: jest.Mocked<MatchRepository>;

  const mockReport: ReportEntity = {
    id: 'report-1',
    user_id: 'user-1',
    type: ReportType.LOST,
    status: ReportStatus.PENDING,
    created_at: new Date(),
  } as ReportEntity;

  beforeEach(async () => {
    const mockReportRepository = {
      findOne: jest.fn(),
      findByUser: jest.fn(),
    };

    const mockMatchRepository = {
      findByLostReport: jest.fn(),
      findByFoundReport: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportQueryService,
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
      ],
    }).compile();

    service = module.get<ReportQueryService>(ReportQueryService);
    reportRepository = module.get(ReportRepository);
    matchRepository = module.get(MatchRepository);
  });

  describe('getReport', () => {
    it('should return report when found and user owns it', async () => {
      reportRepository.findOne.mockResolvedValue(mockReport);

      const result = await service.getReport('report-1', 'user-1');

      expect(result).toEqual(mockReport);
      expect(reportRepository.findOne).toHaveBeenCalledWith('report-1');
    });

    it('should throw NotFoundException when report not found', async () => {
      reportRepository.findOne.mockResolvedValue(null);

      await expect(service.getReport('report-1', 'user-1')).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when user does not own report', async () => {
      reportRepository.findOne.mockResolvedValue(mockReport);

      await expect(service.getReport('report-1', 'other-user')).rejects.toThrow(NotFoundException);
    });
  });

  describe('listReports', () => {
    it('should return reports for user', async () => {
      const reports = [mockReport];
      reportRepository.findByUser.mockResolvedValue(reports);

      const query: ListReportsDto = {};
      const result = await service.listReports('user-1', query);

      expect(result).toEqual(reports);
      expect(reportRepository.findByUser).toHaveBeenCalled();
    });
  });

  describe('getMatchesForReport', () => {
    it('should return matches for lost report', async () => {
      reportRepository.findOne.mockResolvedValue(mockReport);
      const matches = [];
      matchRepository.findByLostReport.mockResolvedValue(matches);

      const result = await service.getMatchesForReport('report-1', 'user-1');

      expect(result.matches).toBeDefined();
      expect(matchRepository.findByLostReport).toHaveBeenCalled();
    });
  });
});
