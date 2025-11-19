import { Test, TestingModule } from '@nestjs/testing';
import { BrowseService } from './browse.service';
import { CategoryRepository } from '../repositories/category.repository';
import { ListingRepository } from '../repositories/listing.repository';
import { CategoryEntity, CategoryStatus } from '../entities/category.entity';
import { ListingEntity, ListingStatus } from '../entities/listing.entity';
import { HomeFeedDto } from '../dto/public/home-feed.dto';
import { SearchListingsDto } from '../dto/public/search-listings.dto';

describe('BrowseService', () => {
  let service: BrowseService;
  let categoryRepository: jest.Mocked<CategoryRepository>;
  let listingRepository: jest.Mocked<ListingRepository>;

  beforeEach(async () => {
    const mockCategoryRepository = {
      findAll: jest.fn(),
    };

    const mockListingRepository = {
      findAll: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BrowseService,
        {
          provide: CategoryRepository,
          useValue: mockCategoryRepository,
        },
        {
          provide: ListingRepository,
          useValue: mockListingRepository,
        },
      ],
    }).compile();

    service = module.get<BrowseService>(BrowseService);
    categoryRepository = module.get(CategoryRepository);
    listingRepository = module.get(ListingRepository);
  });

  describe('getHomeFeed', () => {
    it('should return home feed with categories and listings', async () => {
      const categories = [new CategoryEntity()];
      const listings = [new ListingEntity()];

      categoryRepository.findAll.mockResolvedValue(categories);
      listingRepository.findAll.mockResolvedValue(listings);

      const query: HomeFeedDto = { limit: 20 };
      const result = await service.getHomeFeed(query);

      expect(result.categories).toBeDefined();
      expect(result.featured_listings).toBeDefined();
      expect(result.recent_listings).toBeDefined();
    });
  });

  describe('searchListings', () => {
    it('should search listings by query', async () => {
      const listings = [new ListingEntity()];
      listingRepository.findAll.mockResolvedValue(listings);

      const query: SearchListingsDto = { q: 'test', limit: 20 };
      const result = await service.searchListings(query);

      expect(result.items).toBeDefined();
    });

    it('should filter by category', async () => {
      listingRepository.findAll.mockResolvedValue([]);

      const query: SearchListingsDto = { category_id: 'category-1', limit: 20 };
      await service.searchListings(query);

      expect(listingRepository.findAll).toHaveBeenCalledWith(
        expect.objectContaining({ category_id: 'category-1' }),
      );
    });
  });
});
