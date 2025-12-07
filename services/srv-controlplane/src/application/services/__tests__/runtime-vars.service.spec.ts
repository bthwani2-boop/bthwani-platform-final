import { Test, TestingModule } from '@nestjs/testing';
import { RuntimeVarsService } from '../runtime-vars.service';
import { RuntimeVariableRepository } from '../../../infrastructure/repositories/runtime-variable.repository';
import { AuditLogRepository } from '../../../infrastructure/repositories/audit-log.repository';
import { RuntimeVariableEntity } from '../../../infrastructure/entities/runtime-variable.entity';
import { ScopeLevel, VariableStatus, SensitivityLevel, OwnerRole } from '../../../domain';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('RuntimeVarsService', () => {
  let service: RuntimeVarsService;
  let repository: jest.Mocked<RuntimeVariableRepository>;
  let auditRepository: jest.Mocked<AuditLogRepository>;

  beforeEach(async () => {
    const mockRepository = {
      findById: jest.fn(),
      findByKey: jest.fn(),
      findAll: jest.fn(),
      save: jest.fn(),
    };

    const mockAuditRepository = {
      logChange: jest.fn(),
      getEntityHistory: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RuntimeVarsService,
        {
          provide: RuntimeVariableRepository,
          useValue: mockRepository,
        },
        {
          provide: AuditLogRepository,
          useValue: mockAuditRepository,
        },
      ],
    }).compile();

    service = module.get<RuntimeVarsService>(RuntimeVarsService);
    repository = module.get(RuntimeVariableRepository);
    auditRepository = module.get(AuditLogRepository);
  });

  describe('create', () => {
    it('should create runtime variable successfully', async () => {
      const dto = {
        varKey: 'TEST_VAR',
        defaultValue: 'default',
        serviceRef: 'TEST_SERVICE',
        scope: ScopeLevel.GLOBAL,
        description: 'Test variable',
      };

      const saved = new RuntimeVariableEntity();
      saved.id = 'var-id';
      saved.var_key = dto.varKey;

      repository.findByKey.mockResolvedValue(null);
      repository.save.mockResolvedValue(saved);

      const result = await service.create(dto, 'user-id');

      expect(result).toEqual(saved);
      expect(repository.findByKey).toHaveBeenCalledWith(dto.varKey);
      expect(repository.save).toHaveBeenCalled();
      expect(auditRepository.logChange).toHaveBeenCalled();
    });

    it('should throw BadRequestException if varKey already exists', async () => {
      const dto = {
        varKey: 'EXISTING_VAR',
        defaultValue: 'default',
        serviceRef: 'TEST_SERVICE',
      };

      const existing = new RuntimeVariableEntity();
      repository.findByKey.mockResolvedValue(existing);

      await expect(service.create(dto, 'user-id')).rejects.toThrow(BadRequestException);
    });
  });

  describe('update', () => {
    it('should update runtime variable successfully', async () => {
      const entity = new RuntimeVariableEntity();
      entity.id = 'var-id';
      entity.var_key = 'TEST_VAR';

      const updated = { ...entity, current_value: 'updated' };

      repository.findById.mockResolvedValue(entity);
      repository.save.mockResolvedValue(updated);

      const result = await service.update('var-id', { currentValue: 'updated' }, 'user-id');

      expect(result).toEqual(updated);
      expect(repository.save).toHaveBeenCalled();
      expect(auditRepository.logChange).toHaveBeenCalled();
    });

    it('should throw NotFoundException if variable not found', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.update('non-existent', {}, 'user-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('resolveVariable', () => {
    it('should resolve variable with scoping', async () => {
      const variable = new RuntimeVariableEntity();
      variable.id = 'var-id';
      variable.var_key = 'TEST_VAR';
      variable.scope = ScopeLevel.GLOBAL;
      variable.default_value = 'default';
      variable.current_value = 'current';
      variable.status = VariableStatus.ACTIVE;

      repository.findByKey.mockResolvedValue(variable);

      const result = await service.resolveVariable('TEST_VAR', {
        zone: 'zone-1',
        global: true,
      });

      expect(result).toBeDefined();
      expect(result.resolvedValue).toBeDefined();
      expect(result.scopeUsed).toBeDefined();
    });
  });
});
