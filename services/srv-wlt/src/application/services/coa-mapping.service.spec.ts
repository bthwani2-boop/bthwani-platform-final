import { Test, TestingModule } from '@nestjs/testing';
import { CoaMappingService } from './coa-mapping.service';
import { EntryCategory } from '../../infrastructure/entities/journal-entry.entity';

describe('CoaMappingService', () => {
  let service: CoaMappingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CoaMappingService],
    }).compile();

    service = module.get<CoaMappingService>(CoaMappingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getCoACode', () => {
    it('should return correct CoA code for SALE category with DSH service', () => {
      const result = service.getCoACode(EntryCategory.SALE, 'DSH');

      expect(result).toBe('4101');
    });

    it('should return correct CoA code for SALE category with ARB service', () => {
      const result = service.getCoACode(EntryCategory.SALE, 'ARB');

      expect(result).toBe('4102');
    });

    it('should return default CoA code for SALE category without service', () => {
      const result = service.getCoACode(EntryCategory.SALE);

      expect(result).toBe('4100');
    });

    it('should return correct CoA code for COMMISSION category', () => {
      const result = service.getCoACode(EntryCategory.COMMISSION);

      expect(result).toBe('4200');
    });

    it('should return correct CoA code for SUBSCRIPTION_FEE category', () => {
      const result = service.getCoACode(EntryCategory.SUBSCRIPTION_FEE);

      expect(result).toBe('4201');
    });

    it('should return correct CoA code for SETTLEMENT category', () => {
      const result = service.getCoACode(EntryCategory.SETTLEMENT);

      expect(result).toBe('2001');
    });

    it('should return correct CoA code for REFUND category', () => {
      const result = service.getCoACode(EntryCategory.REFUND);

      expect(result).toBe('2002');
    });

    it('should return correct CoA code for REVENUE category', () => {
      const result = service.getCoACode(EntryCategory.REVENUE);

      expect(result).toBe('5001');
    });

    it('should return null for unmapped category', () => {
      const result = service.getCoACode(EntryCategory.TRANSFER);

      expect(result).toBeNull();
    });
  });

  describe('getCoAName', () => {
    it('should return CoA name in English', () => {
      const result = service.getCoAName('4101', 'en');

      expect(result).toBe('DSH Sales Revenue');
    });

    it('should return CoA name in Arabic', () => {
      const result = service.getCoAName('4101', 'ar');

      expect(result).toBe('إيرادات مبيعات التوصيل');
    });

    it('should return null for unknown code', () => {
      const result = service.getCoAName('9999', 'en');

      expect(result).toBeNull();
    });
  });
});

