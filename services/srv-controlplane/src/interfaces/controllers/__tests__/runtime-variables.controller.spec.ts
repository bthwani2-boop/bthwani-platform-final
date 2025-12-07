import { Test, TestingModule } from '@nestjs/testing';
import { RuntimeVariablesController } from '../runtime-variables.controller';
import { RuntimeVarsService } from '../../../application/services/runtime-vars.service';
import { RuntimeVariableEntity } from '../../../infrastructure/entities/runtime-variable.entity';
import { ScopeLevel, VariableStatus } from '../../../domain';

describe('RuntimeVariablesController', () => {
  let controller: RuntimeVariablesController;
  let service: jest.Mocked<RuntimeVarsService>;

  beforeEach(async () => {
    const mockService = {
      create: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      findByKey: jest.fn(),
      update: jest.fn(),
      deprecate: jest.fn(),
      resolveVariable: jest.fn(),
      getVariableHistory: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [RuntimeVariablesController],
      providers: [
        {
          provide: RuntimeVarsService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<RuntimeVariablesController>(RuntimeVariablesController);
    service = module.get(RuntimeVarsService);
  });

  describe('create', () => {
    it('should create runtime variable', async () => {
      const dto = {
        varKey: 'TEST_VAR',
        defaultValue: 'default',
        serviceRef: 'TEST_SERVICE',
      };

      const variable = new RuntimeVariableEntity();
      variable.id = 'var-id';
      service.create.mockResolvedValue(variable);

      const req = { user: { id: 'user-id' } };
      const result = await controller.create(dto, req);

      expect(result).toEqual(variable);
      expect(service.create).toHaveBeenCalledWith(dto, 'user-id');
    });
  });

  describe('findAll', () => {
    it('should return list of runtime variables', async () => {
      const variables = [new RuntimeVariableEntity(), new RuntimeVariableEntity()];
      service.findAll.mockResolvedValue(variables);

      const result = await controller.findAll('TEST_SERVICE', ScopeLevel.GLOBAL, VariableStatus.ACTIVE);

      expect(result).toEqual(variables);
      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('resolveVariable', () => {
    it('should resolve variable with scoping', async () => {
      const resolution = {
        variable: new RuntimeVariableEntity(),
        resolvedValue: 'resolved',
        scopeUsed: ScopeLevel.GLOBAL,
        precedence: 1,
      };
      service.resolveVariable.mockResolvedValue(resolution);

      const result = await controller.resolveVariable('TEST_VAR', 'zone-1', 'city-1', 'region-1');

      expect(result).toEqual(resolution);
      expect(service.resolveVariable).toHaveBeenCalled();
    });
  });
});
