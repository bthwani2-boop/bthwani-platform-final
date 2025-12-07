import { Test, TestingModule } from '@nestjs/testing';
import { AssetsAssetController } from '../assets-asset.controller';
import { AssetService } from '../../../application/services/asset.service';
import { AssetEntity } from '../../../infrastructure/entities/asset.entity';
import { AssetCategory, AssetStatus } from '../../../domain';

describe('AssetsAssetController', () => {
  let controller: AssetsAssetController;
  let service: jest.Mocked<AssetService>;

  beforeEach(async () => {
    const mockService = {
      createAsset: jest.fn(),
      getAsset: jest.fn(),
      listAssets: jest.fn(),
      searchAssets: jest.fn(),
      updateAsset: jest.fn(),
      archiveAsset: jest.fn(),
      disposeAsset: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AssetsAssetController],
      providers: [
        {
          provide: AssetService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<AssetsAssetController>(AssetsAssetController);
    service = module.get(AssetService);
  });

  describe('createAsset', () => {
    it('should create asset', async () => {
      const dto = {
        asset_code: 'LAP-001',
        name: 'Laptop',
        category: AssetCategory.LAPTOP,
        purchase_date: '2024-01-15',
        purchase_cost: 500000,
        useful_life_months: 36,
      };

      const asset = new AssetEntity();
      asset.id = 'asset-id';
      service.createAsset.mockResolvedValue(asset);

      const result = await controller.createAsset(dto);

      expect(result).toEqual(asset);
      expect(service.createAsset).toHaveBeenCalledWith(dto);
    });
  });

  describe('getAsset', () => {
    it('should return asset by id', async () => {
      const asset = new AssetEntity();
      asset.id = 'asset-id';
      service.getAsset.mockResolvedValue(asset);

      const result = await controller.getAsset('asset-id');

      expect(result).toEqual(asset);
      expect(service.getAsset).toHaveBeenCalledWith('asset-id');
    });
  });

  describe('listAssets', () => {
    it('should return list of assets', async () => {
      const assets = [new AssetEntity(), new AssetEntity()];
      service.listAssets.mockResolvedValue(assets);

      const result = await controller.listAssets({ limit: 20 });

      expect(result).toEqual(assets);
      expect(service.listAssets).toHaveBeenCalled();
    });
  });
});
