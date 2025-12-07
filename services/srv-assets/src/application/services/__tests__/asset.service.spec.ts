import { Test, TestingModule } from '@nestjs/testing';
import { AssetService } from '../asset.service';
import { AssetRepository } from '../../../infrastructure/repositories/asset.repository';
import { LoggerService } from '@core/services/logger.service';
import { AssetEntity } from '../../../infrastructure/entities/asset.entity';
import { AssetStatus, AssetCategory } from '../../../domain';
import { NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';

describe('AssetService', () => {
  let service: AssetService;
  let repository: jest.Mocked<AssetRepository>;
  let logger: jest.Mocked<LoggerService>;

  beforeEach(async () => {
    const mockRepository = {
      create: jest.fn(),
      findOne: jest.fn(),
      findByAssetCode: jest.fn(),
      update: jest.fn(),
      search: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AssetService,
        {
          provide: AssetRepository,
          useValue: mockRepository,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<AssetService>(AssetService);
    repository = module.get(AssetRepository);
    logger = module.get(LoggerService);
  });

  describe('createAsset', () => {
    it('should create an asset successfully', async () => {
      const dto = {
        asset_code: 'LAP-001',
        name: 'Laptop Dell',
        category: AssetCategory.LAPTOP,
        purchase_date: '2024-01-15',
        purchase_cost: 500000,
        useful_life_months: 36,
        residual_value: 50000,
      };

      const savedAsset = new AssetEntity();
      savedAsset.id = 'asset-id';
      savedAsset.asset_code = dto.asset_code;
      savedAsset.name = dto.name;
      savedAsset.status = AssetStatus.ACTIVE;

      repository.findByAssetCode.mockResolvedValue(null);
      repository.create.mockResolvedValue(savedAsset);

      const result = await service.createAsset(dto);

      expect(result).toEqual(savedAsset);
      expect(repository.findByAssetCode).toHaveBeenCalledWith(dto.asset_code);
      expect(repository.create).toHaveBeenCalled();
      expect(logger.log).toHaveBeenCalled();
    });

    it('should throw ConflictException if asset_code already exists', async () => {
      const dto = {
        asset_code: 'LAP-001',
        name: 'Laptop Dell',
        category: AssetCategory.LAPTOP,
        purchase_date: '2024-01-15',
        purchase_cost: 500000,
        useful_life_months: 36,
      };

      const existingAsset = new AssetEntity();
      repository.findByAssetCode.mockResolvedValue(existingAsset);

      await expect(service.createAsset(dto)).rejects.toThrow(ConflictException);
    });

    it('should throw BadRequestException for invalid useful_life_months', async () => {
      const dto = {
        asset_code: 'LAP-001',
        name: 'Laptop Dell',
        category: AssetCategory.LAPTOP,
        purchase_date: '2024-01-15',
        purchase_cost: 500000,
        useful_life_months: 0,
      };

      repository.findByAssetCode.mockResolvedValue(null);

      await expect(service.createAsset(dto)).rejects.toThrow(BadRequestException);
    });
  });

  describe('getAsset', () => {
    it('should return asset by id', async () => {
      const asset = new AssetEntity();
      asset.id = 'asset-id';
      asset.asset_code = 'LAP-001';

      repository.findOne.mockResolvedValue(asset);

      const result = await service.getAsset('asset-id');

      expect(result).toEqual(asset);
      expect(repository.findOne).toHaveBeenCalledWith('asset-id');
    });

    it('should throw NotFoundException if asset not found', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.getAsset('non-existent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateAsset', () => {
    it('should update asset successfully', async () => {
      const asset = new AssetEntity();
      asset.id = 'asset-id';
      asset.status = AssetStatus.ACTIVE;

      const updatedAsset = { ...asset, name: 'Updated Name' };

      repository.findOne.mockResolvedValue(asset);
      repository.update.mockResolvedValue(updatedAsset);

      const result = await service.updateAsset('asset-id', { name: 'Updated Name' });

      expect(result).toEqual(updatedAsset);
      expect(repository.update).toHaveBeenCalled();
    });

    it('should throw NotFoundException if asset not found', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.updateAsset('non-existent', {})).rejects.toThrow(NotFoundException);
    });
  });

  describe('archiveAsset', () => {
    it('should archive asset successfully', async () => {
      const asset = new AssetEntity();
      asset.id = 'asset-id';
      asset.status = AssetStatus.ACTIVE;

      const archivedAsset = { ...asset, status: AssetStatus.RETIRED };

      repository.findOne.mockResolvedValue(asset);
      repository.update.mockResolvedValue(archivedAsset);

      const result = await service.archiveAsset('asset-id', 'No longer needed');

      expect(result.status).toBe(AssetStatus.RETIRED);
      expect(repository.update).toHaveBeenCalled();
    });
  });
});
