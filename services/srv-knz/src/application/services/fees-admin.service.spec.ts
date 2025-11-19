import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { FeesAdminService } from './fees-admin.service';
import { FeeProfileRepository } from '../repositories/fee-profile.repository';
import { AuditLogService } from './audit-log.service';
import {
  FeeProfileEntity,
  FeeProfileStatus,
  FeeProfileScope,
} from '../entities/fee-profile.entity';
import { CreateFeeProfileDto } from '../dto/fees/create-fee-profile.dto';
import { UpdateFeeProfileDto } from '../dto/fees/update-fee-profile.dto';

describe('FeesAdminService', () => {
  let service: FeesAdminService;
  let feeProfileRepository: jest.Mocked<FeeProfileRepository>;
  let auditLogService: jest.Mocked<AuditLogService>;

  beforeEach(async () => {
    const mockFeeProfileRepository = {
      findByCode: jest.fn(),
      create: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
    };

    const mockAuditLogService = {
      log: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FeesAdminService,
        {
          provide: FeeProfileRepository,
          useValue: mockFeeProfileRepository,
        },
        {
          provide: AuditLogService,
          useValue: mockAuditLogService,
        },
      ],
    }).compile();

    service = module.get<FeesAdminService>(FeesAdminService);
    feeProfileRepository = module.get(FeeProfileRepository);
    auditLogService = module.get(AuditLogService);
  });

  describe('createFeeProfile', () => {
    const createDto: CreateFeeProfileDto = {
      code: 'test-profile',
      name: 'Test Profile',
      scope: FeeProfileScope.GLOBAL,
      fee_percentage: 5,
    };

    it('should create fee profile successfully', async () => {
      feeProfileRepository.findByCode.mockResolvedValue(null);

      const saved = new FeeProfileEntity();
      saved.id = 'profile-1';
      saved.code = 'test-profile';
      feeProfileRepository.create.mockResolvedValue(saved);

      const result = await service.createFeeProfile(createDto, 'user-1', 'user@test.com');

      expect(result).toEqual(saved);
      expect(feeProfileRepository.create).toHaveBeenCalled();
      expect(auditLogService.log).toHaveBeenCalled();
    });

    it('should throw ConflictException when code already exists', async () => {
      const existing = new FeeProfileEntity();
      feeProfileRepository.findByCode.mockResolvedValue(existing);

      await expect(service.createFeeProfile(createDto, 'user-1', 'user@test.com')).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('updateFeeProfile', () => {
    it('should update fee profile successfully', async () => {
      const profile = new FeeProfileEntity();
      profile.id = 'profile-1';
      feeProfileRepository.findOne.mockResolvedValue(profile);
      feeProfileRepository.update.mockResolvedValue(profile);

      const updateDto: UpdateFeeProfileDto = { fee_percentage: 6 };
      const result = await service.updateFeeProfile(
        'profile-1',
        updateDto,
        'user-1',
        'user@test.com',
      );

      expect(result).toEqual(profile);
      expect(feeProfileRepository.update).toHaveBeenCalled();
    });

    it('should throw NotFoundException when profile not found', async () => {
      feeProfileRepository.findOne.mockResolvedValue(null);

      await expect(
        service.updateFeeProfile('profile-1', {}, 'user-1', 'user@test.com'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
