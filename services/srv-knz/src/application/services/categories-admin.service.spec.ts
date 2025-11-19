import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { CategoriesAdminService } from './categories-admin.service';
import { CategoryRepository } from '../repositories/category.repository';
import { AuditLogService } from './audit-log.service';
import { CategoryEntity, CategoryStatus } from '../entities/category.entity';
import { CreateCategoryDto } from '../dto/categories/create-category.dto';
import { UpdateCategoryDto } from '../dto/categories/update-category.dto';

describe('CategoriesAdminService', () => {
  let service: CategoriesAdminService;
  let categoryRepository: jest.Mocked<CategoryRepository>;
  let auditLogService: jest.Mocked<AuditLogService>;

  beforeEach(async () => {
    const mockCategoryRepository = {
      findByCode: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      findAll: jest.fn(),
    };

    const mockAuditLogService = {
      log: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriesAdminService,
        {
          provide: CategoryRepository,
          useValue: mockCategoryRepository,
        },
        {
          provide: AuditLogService,
          useValue: mockAuditLogService,
        },
      ],
    }).compile();

    service = module.get<CategoriesAdminService>(CategoriesAdminService);
    categoryRepository = module.get(CategoryRepository);
    auditLogService = module.get(AuditLogService);
  });

  describe('createCategory', () => {
    const createDto: CreateCategoryDto = {
      code: 'test-category',
      name_ar: 'فئة تجريبية',
      name_en: 'Test Category',
    };

    it('should create category successfully', async () => {
      categoryRepository.findByCode.mockResolvedValue(null);

      const saved = new CategoryEntity();
      saved.id = 'category-1';
      saved.code = 'test-category';
      categoryRepository.create.mockResolvedValue(saved);

      const result = await service.createCategory(createDto, 'user-1', 'user@test.com');

      expect(result).toEqual(saved);
      expect(categoryRepository.create).toHaveBeenCalled();
      expect(auditLogService.log).toHaveBeenCalled();
    });

    it('should throw ConflictException when code already exists', async () => {
      const existing = new CategoryEntity();
      categoryRepository.findByCode.mockResolvedValue(existing);

      await expect(service.createCategory(createDto, 'user-1', 'user@test.com')).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('updateCategory', () => {
    it('should update category successfully', async () => {
      const category = new CategoryEntity();
      category.id = 'category-1';
      categoryRepository.findOne.mockResolvedValue(category);
      categoryRepository.update.mockResolvedValue(category);

      const updateDto: UpdateCategoryDto = { name_ar: 'فئة محدثة' };
      const result = await service.updateCategory(
        'category-1',
        updateDto,
        'user-1',
        'user@test.com',
      );

      expect(result).toEqual(category);
      expect(categoryRepository.update).toHaveBeenCalled();
    });

    it('should throw NotFoundException when category not found', async () => {
      categoryRepository.findOne.mockResolvedValue(null);

      await expect(
        service.updateCategory('category-1', {}, 'user-1', 'user@test.com'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
