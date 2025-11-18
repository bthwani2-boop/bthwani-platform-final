import {Test, TestingModule} from '@nestjs/testing';
import {NotFoundException} from '@nestjs/common';
import {AbuseModerationService} from './abuse-moderation.service';
import {AbuseReportRepository} from '../repositories/abuse-report.repository';
import {ListingRepository} from '../repositories/listing.repository';
import {AuditLogService} from './audit-log.service';
import {AbuseReportEntity, AbuseReportStatus} from '../entities/abuse-report.entity';
import {ListingEntity, ListingStatus} from '../entities/listing.entity';
import {ModerateListingDto, ModerationAction} from '../dto/abuse/moderate-listing.dto';
import {ResolveReportDto, ResolutionAction} from '../dto/abuse/resolve-report.dto';

describe('AbuseModerationService', () => {
  let service: AbuseModerationService;
  let abuseReportRepository: jest.Mocked<AbuseReportRepository>;
  let listingRepository: jest.Mocked<ListingRepository>;
  let auditLogService: jest.Mocked<AuditLogService>;

  beforeEach(async () => {
    const mockAbuseReportRepository = {
      findOne: jest.fn(),
      update: jest.fn(),
    };

    const mockListingRepository = {
      findOne: jest.fn(),
      update: jest.fn(),
    };

    const mockAuditLogService = {
      log: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AbuseModerationService,
        {
          provide: AbuseReportRepository,
          useValue: mockAbuseReportRepository,
        },
        {
          provide: ListingRepository,
          useValue: mockListingRepository,
        },
        {
          provide: AuditLogService,
          useValue: mockAuditLogService,
        },
      ],
    }).compile();

    service = module.get<AbuseModerationService>(AbuseModerationService);
    abuseReportRepository = module.get(AbuseReportRepository);
    listingRepository = module.get(ListingRepository);
    auditLogService = module.get(AuditLogService);
  });

  describe('moderateListing', () => {
    it('should moderate listing successfully', async () => {
      const listing = new ListingEntity();
      listing.id = 'listing-1';
      listing.status = ListingStatus.ACTIVE;
      listingRepository.findOne.mockResolvedValue(listing);
      listingRepository.update.mockResolvedValue(listing);

      const moderateDto: ModerateListingDto = {
        action: ModerationAction.HIDE,
        reason: 'Violation',
      };

      const result = await service.moderateListing(
        'listing-1',
        moderateDto,
        'user-1',
        'user@test.com',
      );

      expect(result).toEqual(listing);
      expect(listingRepository.update).toHaveBeenCalled();
      expect(auditLogService.log).toHaveBeenCalled();
    });

    it('should throw NotFoundException when listing not found', async () => {
      listingRepository.findOne.mockResolvedValue(null);

      const moderateDto: ModerateListingDto = {
        action: ModerationAction.WARN,
        reason: 'Test',
      };

      await expect(
        service.moderateListing('listing-1', moderateDto, 'user-1', 'user@test.com'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('resolveReport', () => {
    it('should resolve report successfully', async () => {
      const report = new AbuseReportEntity();
      report.id = 'report-1';
      report.status = AbuseReportStatus.PENDING;
      abuseReportRepository.findOne.mockResolvedValue(report);
      abuseReportRepository.update.mockResolvedValue(report);

      const resolveDto: ResolveReportDto = {
        action: ResolutionAction.DISMISS,
        reason: 'No violation',
      };

      const result = await service.resolveReport(
        'report-1',
        resolveDto,
        'user-1',
        'user@test.com',
      );

      expect(result).toEqual(report);
      expect(abuseReportRepository.update).toHaveBeenCalled();
    });
  });
});

