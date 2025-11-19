import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { ClaimService } from './claim.service';
import { MatchRepository } from '../../infrastructure/repositories/match.repository';
import { ClaimRepository } from '../../infrastructure/repositories/claim.repository';
import { ReportRepository } from '../../infrastructure/repositories/report.repository';
import { LoggerService } from '@core/services/logger.service';
import { MrfNotificationAdapter } from '../../infrastructure/adapters/mrf-notification.adapter';
import { MrfAuditLogger } from './mrf-audit-logger.service';
import { ClaimEntity, ClaimStatus } from '../../infrastructure/entities/claim.entity';
import { MatchEntity, MatchStatus } from '../../infrastructure/entities/match.entity';
import { ReportEntity, ReportType } from '../../infrastructure/entities/report.entity';
import { CreateClaimDto } from '../../interfaces/dto/claims/create-claim.dto';

describe('ClaimService', () => {
  let service: ClaimService;
  let matchRepository: jest.Mocked<MatchRepository>;
  let claimRepository: jest.Mocked<ClaimRepository>;
  let reportRepository: jest.Mocked<ReportRepository>;
  let logger: jest.Mocked<LoggerService>;
  let notificationAdapter: jest.Mocked<MrfNotificationAdapter>;
  let auditLogger: jest.Mocked<MrfAuditLogger>;

  const mockMatch: MatchEntity = {
    id: 'match-1',
    lost_report_id: 'lost-1',
    found_report_id: 'found-1',
    status: MatchStatus.ACCEPTED,
  } as MatchEntity;

  beforeEach(async () => {
    const mockMatchRepository = {
      findOne: jest.fn(),
    };

    const mockClaimRepository = {
      findByMatch: jest.fn(),
      create: jest.fn(),
    };

    const mockReportRepository = {
      findOne: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
    };

    const mockNotificationAdapter = {
      notifyClaimCreated: jest.fn(),
    };

    const mockAuditLogger = {
      log: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClaimService,
        {
          provide: MatchRepository,
          useValue: mockMatchRepository,
        },
        {
          provide: ClaimRepository,
          useValue: mockClaimRepository,
        },
        {
          provide: ReportRepository,
          useValue: mockReportRepository,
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

    service = module.get<ClaimService>(ClaimService);
    matchRepository = module.get(MatchRepository);
    claimRepository = module.get(ClaimRepository);
    reportRepository = module.get(ReportRepository);
    logger = module.get(LoggerService);
    notificationAdapter = module.get(MrfNotificationAdapter);
    auditLogger = module.get(MrfAuditLogger);
  });

  describe('createClaim', () => {
    const createDto: CreateClaimDto = {
      verification_proof: 'Proof text',
    };

    it('should return existing claim if exists', async () => {
      const existing = new ClaimEntity();
      existing.id = 'claim-1';
      claimRepository.findByMatch.mockResolvedValue(existing);

      const result = await service.createClaim('match-1', 'user-1', createDto);

      expect(result).toEqual(existing);
      expect(claimRepository.create).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when match not found', async () => {
      claimRepository.findByMatch.mockResolvedValue(null);
      matchRepository.findOne.mockResolvedValue(null);

      await expect(service.createClaim('match-1', 'user-1', createDto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException when match is not accepted', async () => {
      const pendingMatch = { ...mockMatch, status: MatchStatus.PENDING };
      claimRepository.findByMatch.mockResolvedValue(null);
      matchRepository.findOne.mockResolvedValue(pendingMatch);

      await expect(service.createClaim('match-1', 'user-1', createDto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should create claim successfully', async () => {
      claimRepository.findByMatch.mockResolvedValue(null);
      matchRepository.findOne.mockResolvedValue(mockMatch);

      const lostReport: ReportEntity = {
        id: 'lost-1',
        user_id: 'user-1',
        type: ReportType.LOST,
      } as ReportEntity;

      const foundReport: ReportEntity = {
        id: 'found-1',
        user_id: 'user-2',
        type: ReportType.FOUND,
      } as ReportEntity;

      reportRepository.findOne.mockResolvedValueOnce(lostReport).mockResolvedValueOnce(foundReport);

      const saved = new ClaimEntity();
      saved.id = 'claim-1';
      saved.status = ClaimStatus.PENDING;
      claimRepository.create.mockResolvedValue(saved);

      const result = await service.createClaim('match-1', 'user-1', createDto);

      expect(result).toEqual(saved);
      expect(claimRepository.create).toHaveBeenCalled();
      expect(notificationAdapter.notifyClaimCreated).toHaveBeenCalled();
      expect(auditLogger.log).toHaveBeenCalled();
    });
  });
});
