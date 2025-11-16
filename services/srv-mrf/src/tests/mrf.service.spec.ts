import { Test, TestingModule } from '@nestjs/testing';
import { ReportCommandService } from '../application/services/report-command.service';
import { ReportRepository } from '../infrastructure/repositories/report.repository';
import { MatchingService } from '../application/services/matching.service';

describe('MRF Service', () => {
  let reportCommandService: ReportCommandService;
  let reportRepository: ReportRepository;
  let matchingService: MatchingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportCommandService,
        {
          provide: ReportRepository,
          useValue: {
            findByIdempotencyKey: jest.fn(),
            create: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
          },
        },
        {
          provide: MatchingService,
          useValue: {
            findMatches: jest.fn(),
          },
        },
      ],
    }).compile();

    reportCommandService = module.get<ReportCommandService>(ReportCommandService);
    reportRepository = module.get<ReportRepository>(ReportRepository);
    matchingService = module.get<MatchingService>(MatchingService);
  });

  it('should be defined', () => {
    expect(reportCommandService).toBeDefined();
    expect(reportRepository).toBeDefined();
    expect(matchingService).toBeDefined();
  });
});

