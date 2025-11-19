import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { PublicListingService } from './public-listing.service';
import { ListingRepository } from '../repositories/listing.repository';
import { FavoriteRepository } from '../repositories/favorite.repository';
import { ListingEntity, ListingStatus } from '../entities/listing.entity';
import { FavoriteEntity } from '../entities/favorite.entity';

describe('PublicListingService', () => {
  let service: PublicListingService;
  let listingRepository: jest.Mocked<ListingRepository>;
  let favoriteRepository: jest.Mocked<FavoriteRepository>;

  const mockListing: ListingEntity = {
    id: 'listing-1',
    seller_id: 'seller-1',
    status: ListingStatus.ACTIVE,
    view_count: 0,
    created_at: new Date(),
  } as ListingEntity;

  beforeEach(async () => {
    const mockListingRepository = {
      findOne: jest.fn(),
      update: jest.fn(),
    };

    const mockFavoriteRepository = {
      findOne: jest.fn(),
      delete: jest.fn(),
      create: jest.fn(),
      findByUser: jest.fn(),
      isFavorited: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PublicListingService,
        {
          provide: ListingRepository,
          useValue: mockListingRepository,
        },
        {
          provide: FavoriteRepository,
          useValue: mockFavoriteRepository,
        },
      ],
    }).compile();

    service = module.get<PublicListingService>(PublicListingService);
    listingRepository = module.get(ListingRepository);
    favoriteRepository = module.get(FavoriteRepository);
  });

  describe('getListing', () => {
    it('should return listing when found and active', async () => {
      listingRepository.findOne.mockResolvedValue(mockListing);

      const result = await service.getListing('listing-1', 'user-1');

      expect(result).toEqual(mockListing);
      expect(listingRepository.update).toHaveBeenCalled();
    });

    it('should throw NotFoundException when listing not found', async () => {
      listingRepository.findOne.mockResolvedValue(null);

      await expect(service.getListing('listing-1')).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when listing is not active', async () => {
      const inactiveListing = { ...mockListing, status: ListingStatus.SOFT_DISABLED };
      listingRepository.findOne.mockResolvedValue(inactiveListing);

      await expect(service.getListing('listing-1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('toggleFavorite', () => {
    it('should add favorite when not exists', async () => {
      listingRepository.findOne.mockResolvedValue(mockListing);
      favoriteRepository.findOne.mockResolvedValue(null);

      const favorite = new FavoriteEntity();
      favoriteRepository.create.mockResolvedValue(favorite);

      const result = await service.toggleFavorite('listing-1', 'user-1');

      expect(result.is_favorite).toBe(true);
      expect(favoriteRepository.create).toHaveBeenCalled();
    });

    it('should remove favorite when exists', async () => {
      listingRepository.findOne.mockResolvedValue(mockListing);
      const existing = new FavoriteEntity();
      favoriteRepository.findOne.mockResolvedValue(existing);

      const result = await service.toggleFavorite('listing-1', 'user-1');

      expect(result.is_favorite).toBe(false);
      expect(favoriteRepository.delete).toHaveBeenCalled();
    });
  });

  describe('getFavorites', () => {
    it('should return favorites with pagination', async () => {
      const favorites = [new FavoriteEntity()];
      favoriteRepository.findByUser.mockResolvedValue(favorites);

      const result = await service.getFavorites('user-1', { limit: 20 });

      expect(result.items).toEqual(favorites);
      expect(favoriteRepository.findByUser).toHaveBeenCalled();
    });
  });
});
