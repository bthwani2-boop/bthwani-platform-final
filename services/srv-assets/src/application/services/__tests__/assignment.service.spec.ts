import { Test, TestingModule } from '@nestjs/testing';
import { AssignmentService } from '../assignment.service';
import { AssetAssignmentRepository } from '../../../infrastructure/repositories/asset-assignment.repository';
import { AssetRepository } from '../../../infrastructure/repositories/asset.repository';
import { LoggerService } from '@core/services/logger.service';
import { AssetEntity } from '../../../infrastructure/entities/asset.entity';
import { AssetAssignmentEntity } from '../../../infrastructure/entities/asset-assignment.entity';
import { AssetStatus, AssignmentStatus } from '../../../domain';
import { NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';

describe('AssignmentService', () => {
  let service: AssignmentService;
  let assignmentRepository: jest.Mocked<AssetAssignmentRepository>;
  let assetRepository: jest.Mocked<AssetRepository>;
  let logger: jest.Mocked<LoggerService>;

  beforeEach(async () => {
    const mockAssignmentRepository = {
      create: jest.fn(),
      findOne: jest.fn(),
      findByAssetId: jest.fn(),
      findActiveAssignments: jest.fn(),
      update: jest.fn(),
    };

    const mockAssetRepository = {
      findOne: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AssignmentService,
        {
          provide: AssetAssignmentRepository,
          useValue: mockAssignmentRepository,
        },
        {
          provide: AssetRepository,
          useValue: mockAssetRepository,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<AssignmentService>(AssignmentService);
    assignmentRepository = module.get(AssetAssignmentRepository);
    assetRepository = module.get(AssetRepository);
    logger = module.get(LoggerService);
  });

  describe('assignAsset', () => {
    it('should assign asset successfully', async () => {
      const asset = new AssetEntity();
      asset.id = 'asset-id';
      asset.status = AssetStatus.ACTIVE;

      const assignment = new AssetAssignmentEntity();
      assignment.id = 'assignment-id';
      assignment.asset_id = 'asset-id';
      assignment.employee_id = 'employee-id';
      assignment.status = AssignmentStatus.ACTIVE;

      assetRepository.findOne.mockResolvedValue(asset);
      assignmentRepository.findActiveAssignments.mockResolvedValue([]);
      assignmentRepository.create.mockResolvedValue(assignment);

      const result = await service.assignAsset({
        asset_id: 'asset-id',
        employee_id: 'employee-id',
        assigned_from: new Date('2024-01-15'),
      });

      expect(result).toEqual(assignment);
      expect(assetRepository.findOne).toHaveBeenCalledWith('asset-id');
      expect(assignmentRepository.create).toHaveBeenCalled();
    });

    it('should throw NotFoundException if asset not found', async () => {
      assetRepository.findOne.mockResolvedValue(null);

      await expect(
        service.assignAsset({
          asset_id: 'non-existent',
          assigned_from: new Date(),
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException if asset already assigned', async () => {
      const asset = new AssetEntity();
      asset.id = 'asset-id';
      asset.status = AssetStatus.ACTIVE;

      const existingAssignment = new AssetAssignmentEntity();

      assetRepository.findOne.mockResolvedValue(asset);
      assignmentRepository.findActiveAssignments.mockResolvedValue([existingAssignment]);

      await expect(
        service.assignAsset({
          asset_id: 'asset-id',
          assigned_from: new Date(),
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('unassignAsset', () => {
    it('should unassign asset successfully', async () => {
      const assignment = new AssetAssignmentEntity();
      assignment.id = 'assignment-id';
      assignment.status = AssignmentStatus.ACTIVE;

      const returnedAssignment = { ...assignment, status: AssignmentStatus.RETURNED };

      assignmentRepository.findOne.mockResolvedValue(assignment);
      assignmentRepository.update.mockResolvedValue(returnedAssignment);

      const result = await service.unassignAsset('assignment-id', new Date(), 'Returned');

      expect(result.status).toBe(AssignmentStatus.RETURNED);
      expect(assignmentRepository.update).toHaveBeenCalled();
    });

    it('should throw NotFoundException if assignment not found', async () => {
      assignmentRepository.findOne.mockResolvedValue(null);

      await expect(service.unassignAsset('non-existent', new Date())).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
