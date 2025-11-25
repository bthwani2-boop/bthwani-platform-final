import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { RuntimeVariableEntity } from '../../infrastructure/entities/runtime-variable.entity';
import { RuntimeVariableRepository } from '../../infrastructure/repositories/runtime-variable.repository';
import { AuditLogRepository } from '../../infrastructure/repositories/audit-log.repository';
import {
  RuntimeVariable,
  ScopeLevel,
  VariableStatus,
  ChangeType,
  ApprovalStatus,
  ScopeContext,
  VariableResolution
} from '../../domain';
import { CreateRuntimeVariableDto } from '../../interfaces/dto/runtime-variable/create-runtime-variable.dto';
import { UpdateRuntimeVariableDto } from '../../interfaces/dto/runtime-variable/update-runtime-variable.dto';

@Injectable()
export class RuntimeVarsService {
  constructor(
    private readonly runtimeVarRepository: RuntimeVariableRepository,
    private readonly auditLogRepository: AuditLogRepository,
  ) {}

  async create(createDto: CreateRuntimeVariableDto, userId: string): Promise<RuntimeVariableEntity> {
    // Check if variable key already exists
    const existing = await this.runtimeVarRepository.findByKey(createDto.varKey);
    if (existing) {
      throw new BadRequestException(`Runtime variable with key ${createDto.varKey} already exists`);
    }

    const entity = new RuntimeVariableEntity();
    entity.var_key = createDto.varKey;
    entity.scope = createDto.scope || ScopeLevel.GLOBAL;
    entity.default_value = createDto.defaultValue;
    entity.current_value = createDto.defaultValue; // Start with default value
    entity.service_ref = createDto.serviceRef;
    entity.description = createDto.description;
    entity.status = VariableStatus.DRAFT;
    entity.sensitivity = createDto.sensitivity;
    entity.owner_role = createDto.ownerRole;
    entity.effective_at = createDto.effectiveAt;
    entity.sunset_at = createDto.sunsetAt;
    entity.ttl_days = createDto.ttlDays;
    entity.created_by = userId;
    entity.updated_by = userId;

    const saved = await this.runtimeVarRepository.save(entity);

    // Audit log
    await this.auditLogRepository.logChange(
      'runtime_var',
      saved.id,
      ChangeType.CREATE,
      null,
      this.entityToRecord(saved),
      `Created runtime variable ${createDto.varKey}`,
      userId,
      'EDITOR',
      ApprovalStatus.PENDING
    );

    return saved;
  }

  async update(id: string, updateDto: UpdateRuntimeVariableDto, userId: string): Promise<RuntimeVariableEntity> {
    const entity = await this.runtimeVarRepository.findById(id);
    if (!entity) {
      throw new NotFoundException(`Runtime variable with id ${id} not found`);
    }

    const oldValue = this.entityToRecord(entity);

    // Update fields
    if (updateDto.currentValue !== undefined) {
      entity.current_value = updateDto.currentValue;
    }
    if (updateDto.description !== undefined) {
      entity.description = updateDto.description;
    }
    if (updateDto.status !== undefined) {
      entity.status = updateDto.status;
    }
    if (updateDto.effectiveAt !== undefined) {
      entity.effective_at = updateDto.effectiveAt;
    }
    if (updateDto.sunsetAt !== undefined) {
      entity.sunset_at = updateDto.sunsetAt;
    }
    if (updateDto.ttlDays !== undefined) {
      entity.ttl_days = updateDto.ttlDays;
    }
    entity.updated_by = userId;
    entity.updated_at = new Date();

    const saved = await this.runtimeVarRepository.save(entity);

    // Audit log
    await this.auditLogRepository.logChange(
      'runtime_var',
      id,
      ChangeType.UPDATE,
      oldValue,
      this.entityToRecord(saved),
      updateDto.reason || `Updated runtime variable ${entity.var_key}`,
      userId,
      'EDITOR',
      ApprovalStatus.PENDING
    );

    return saved;
  }

  async findAll(filters?: {
    serviceRef?: string;
    scope?: ScopeLevel;
    status?: VariableStatus;
    ownerRole?: string;
  }): Promise<RuntimeVariableEntity[]> {
    return this.runtimeVarRepository.findAll(filters);
  }

  async findById(id: string): Promise<RuntimeVariableEntity> {
    const entity = await this.runtimeVarRepository.findById(id);
    if (!entity) {
      throw new NotFoundException(`Runtime variable with id ${id} not found`);
    }
    return entity;
  }

  async findByKey(varKey: string): Promise<RuntimeVariableEntity | null> {
    return this.runtimeVarRepository.findByKey(varKey);
  }

  async resolveVariable(varKey: string, context?: ScopeContext): Promise<VariableResolution | null> {
    const variable = await this.runtimeVarRepository.findByKey(varKey);
    if (!variable) {
      return null;
    }

    // If variable is not active, return null
    if (variable.status !== VariableStatus.ACTIVE) {
      return null;
    }

    // Check effective/sunset dates
    const now = new Date();
    if (variable.effective_at && variable.effective_at > now) {
      return null; // Not yet effective
    }
    if (variable.sunset_at && variable.sunset_at < now) {
      return null; // Expired
    }

    // Resolve value based on scope hierarchy: Zone > City > Region > Global
    let resolvedValue = variable.default_value;
    let scopeUsed = ScopeLevel.GLOBAL;
    let precedence = 1;

    if (context) {
      // Zone-level override
      if (context.zone && variable.zone_scope === context.zone) {
        resolvedValue = variable.current_value;
        scopeUsed = ScopeLevel.ZONE;
        precedence = 4;
      }
      // City-level override
      else if (context.city && variable.city_scope === context.city) {
        resolvedValue = variable.current_value;
        scopeUsed = ScopeLevel.CITY;
        precedence = 3;
      }
      // Region-level override
      else if (context.region && variable.region_scope === context.region) {
        resolvedValue = variable.current_value;
        scopeUsed = ScopeLevel.REGION;
        precedence = 2;
      }
    }

    return {
      variable: this.entityToDomain(variable),
      resolvedValue,
      scopeUsed,
      precedence
    };
  }

  async getVariableHistory(varKey: string): Promise<any[]> {
    return this.auditLogRepository.getEntityHistory('runtime_var', varKey);
  }

  async deprecate(id: string, reason: string, userId: string): Promise<RuntimeVariableEntity> {
    const entity = await this.runtimeVarRepository.findById(id);
    if (!entity) {
      throw new NotFoundException(`Runtime variable with id ${id} not found`);
    }

    const oldValue = this.entityToRecord(entity);

    entity.status = VariableStatus.DEPRECATED;
    entity.updated_by = userId;
    entity.updated_at = new Date();

    const saved = await this.runtimeVarRepository.save(entity);

    // Audit log
    await this.auditLogRepository.logChange(
      'runtime_var',
      id,
      ChangeType.DELETE,
      oldValue,
      this.entityToRecord(saved),
      reason,
      userId,
      'ADMIN',
      ApprovalStatus.APPROVED
    );

    return saved;
  }

  private entityToDomain(entity: RuntimeVariableEntity): RuntimeVariable {
    return {
      id: entity.id,
      varKey: entity.var_key,
      scope: entity.scope,
      defaultValue: entity.default_value,
      currentValue: entity.current_value,
      serviceRef: entity.service_ref,
      description: entity.description,
      status: entity.status,
      sensitivity: entity.sensitivity,
      ownerRole: entity.owner_role,
      effectiveAt: entity.effective_at,
      sunsetAt: entity.sunset_at,
      ttlDays: entity.ttl_days,
      createdAt: entity.created_at,
      updatedAt: entity.updated_at,
      createdBy: entity.created_by,
      updatedBy: entity.updated_by,
    };
  }

  private entityToRecord(entity: RuntimeVariableEntity): Record<string, any> {
    return {
      id: entity.id,
      var_key: entity.var_key,
      scope: entity.scope,
      default_value: entity.default_value,
      current_value: entity.current_value,
      service_ref: entity.service_ref,
      description: entity.description,
      status: entity.status,
      sensitivity: entity.sensitivity,
      owner_role: entity.owner_role,
      effective_at: entity.effective_at,
      sunset_at: entity.sunset_at,
      ttl_days: entity.ttl_days,
      created_by: entity.created_by,
      updated_by: entity.updated_by,
      created_at: entity.created_at,
      updated_at: entity.updated_at,
    };
  }
}
