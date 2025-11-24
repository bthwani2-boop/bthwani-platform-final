import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { FeatureFlagEntity } from '../../infrastructure/entities/feature-flag.entity';
import { FeatureFlagRepository } from '../../infrastructure/repositories/feature-flag.repository';
import { AuditLogRepository } from '../../infrastructure/repositories/audit-log.repository';
import { FeatureFlag, FeatureFlagContext, ChangeType, ApprovalStatus } from '../../domain';
import { CreateFeatureFlagDto } from '../../interfaces/dto/feature-flag/create-feature-flag.dto';
import { UpdateFeatureFlagDto } from '../../interfaces/dto/feature-flag/update-feature-flag.dto';

@Injectable()
export class FeatureFlagsService {
  constructor(
    private readonly featureFlagRepository: FeatureFlagRepository,
    private readonly auditLogRepository: AuditLogRepository,
  ) {}

  async create(createDto: CreateFeatureFlagDto, userId: string): Promise<FeatureFlagEntity> {
    // Check if flag key already exists
    const existing = await this.featureFlagRepository.findByKey(createDto.flagKey);
    if (existing) {
      throw new BadRequestException(`Feature flag with key ${createDto.flagKey} already exists`);
    }

    const entity = new FeatureFlagEntity();
    entity.flag_key = createDto.flagKey;
    entity.name = createDto.name;
    entity.description = createDto.description;
    entity.service_ref = createDto.serviceRef;
    entity.enabled = createDto.enabled || false;
    entity.rollout_percentage = createDto.rolloutPercentage || 0;
    entity.target_users = createDto.targetUsers;
    entity.target_environments = createDto.targetEnvironments;
    entity.conditions = createDto.conditions;
    entity.created_by = userId;
    entity.updated_by = userId;

    const saved = await this.featureFlagRepository.save(entity);

    // Audit log
    await this.auditLogRepository.logChange(
      'feature_flag',
      saved.id,
      ChangeType.CREATE,
      null,
      this.entityToRecord(saved),
      `Created feature flag ${createDto.flagKey}`,
      userId,
      'EDITOR',
      ApprovalStatus.PENDING
    );

    return saved;
  }

  async update(id: string, updateDto: UpdateFeatureFlagDto, userId: string): Promise<FeatureFlagEntity> {
    const entity = await this.featureFlagRepository.findById(id);
    if (!entity) {
      throw new NotFoundException(`Feature flag with id ${id} not found`);
    }

    const oldValue = this.entityToRecord(entity);

    // Update fields
    if (updateDto.name !== undefined) {
      entity.name = updateDto.name;
    }
    if (updateDto.description !== undefined) {
      entity.description = updateDto.description;
    }
    if (updateDto.enabled !== undefined) {
      entity.enabled = updateDto.enabled;
    }
    if (updateDto.rolloutPercentage !== undefined) {
      entity.rollout_percentage = updateDto.rolloutPercentage;
    }
    if (updateDto.targetUsers !== undefined) {
      entity.target_users = updateDto.targetUsers;
    }
    if (updateDto.targetEnvironments !== undefined) {
      entity.target_environments = updateDto.targetEnvironments;
    }
    if (updateDto.conditions !== undefined) {
      entity.conditions = updateDto.conditions;
    }
    entity.updated_by = userId;
    entity.updated_at = new Date();

    const saved = await this.featureFlagRepository.save(entity);

    // Audit log
    await this.auditLogRepository.logChange(
      'feature_flag',
      id,
      ChangeType.UPDATE,
      oldValue,
      this.entityToRecord(saved),
      updateDto.reason || `Updated feature flag ${entity.flag_key}`,
      userId,
      'EDITOR',
      ApprovalStatus.PENDING
    );

    return saved;
  }

  async toggle(id: string, enabled: boolean, reason: string, userId: string): Promise<FeatureFlagEntity> {
    const entity = await this.featureFlagRepository.findById(id);
    if (!entity) {
      throw new NotFoundException(`Feature flag with id ${id} not found`);
    }

    const oldValue = this.entityToRecord(entity);

    entity.enabled = enabled;
    entity.updated_by = userId;
    entity.updated_at = new Date();

    const saved = await this.featureFlagRepository.save(entity);

    // Audit log
    await this.auditLogRepository.logChange(
      'feature_flag',
      id,
      ChangeType.TOGGLE,
      oldValue,
      this.entityToRecord(saved),
      reason,
      userId,
      'EDITOR',
      ApprovalStatus.PENDING
    );

    return saved;
  }

  async rollout(id: string, percentage: number, reason: string, userId: string): Promise<FeatureFlagEntity> {
    const entity = await this.featureFlagRepository.findById(id);
    if (!entity) {
      throw new NotFoundException(`Feature flag with id ${id} not found`);
    }

    if (percentage < 0 || percentage > 100) {
      throw new BadRequestException('Rollout percentage must be between 0 and 100');
    }

    const oldValue = this.entityToRecord(entity);

    entity.rollout_percentage = percentage;
    entity.updated_by = userId;
    entity.updated_at = new Date();

    const saved = await this.featureFlagRepository.save(entity);

    // Audit log
    await this.auditLogRepository.logChange(
      'feature_flag',
      id,
      ChangeType.ROLLOUT,
      oldValue,
      this.entityToRecord(saved),
      reason,
      userId,
      'EDITOR',
      ApprovalStatus.PENDING
    );

    return saved;
  }

  async findAll(filters?: {
    serviceRef?: string;
    enabled?: boolean;
  }): Promise<FeatureFlagEntity[]> {
    return this.featureFlagRepository.findAll(filters);
  }

  async findById(id: string): Promise<FeatureFlagEntity> {
    const entity = await this.featureFlagRepository.findById(id);
    if (!entity) {
      throw new NotFoundException(`Feature flag with id ${id} not found`);
    }
    return entity;
  }

  async findByKey(flagKey: string): Promise<FeatureFlagEntity | null> {
    return this.featureFlagRepository.findByKey(flagKey);
  }

  async isEnabled(flagKey: string, context: FeatureFlagContext): Promise<boolean> {
    const flag = await this.featureFlagRepository.findByKey(flagKey);
    if (!flag) {
      return false;
    }

    // Check if globally enabled
    if (!flag.enabled) {
      return false;
    }

    // Check target environments
    if (flag.target_environments && flag.target_environments.length > 0) {
      if (!flag.target_environments.includes(context.environment)) {
        return false;
      }
    }

    // Check target users (highest priority)
    if (flag.target_users && flag.target_users.length > 0) {
      if (context.userId && flag.target_users.includes(context.userId)) {
        return true;
      }
      return false;
    }

    // Check rollout percentage
    if (flag.rollout_percentage < 100) {
      const userHash = this.hashUserId(context.userId || context.environment);
      const userPercentage = (userHash % 100) + 1;
      if (userPercentage > flag.rollout_percentage) {
        return false;
      }
    }

    // Check custom conditions
    if (flag.conditions && context.attributes) {
      return this.evaluateConditions(flag.conditions, context.attributes);
    }

    return true;
  }

  async getFlagHistory(flagKey: string): Promise<any[]> {
    return this.auditLogRepository.getEntityHistory('feature_flag', flagKey);
  }

  private hashUserId(userId: string): number {
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
      const char = userId.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  private evaluateConditions(conditions: Record<string, any>, attributes: Record<string, any>): boolean {
    // Simple condition evaluation - can be extended with a proper rules engine
    for (const [key, expectedValue] of Object.entries(conditions)) {
      const actualValue = attributes[key];
      if (actualValue !== expectedValue) {
        return false;
      }
    }
    return true;
  }

  private entityToRecord(entity: FeatureFlagEntity): Record<string, any> {
    return {
      id: entity.id,
      flag_key: entity.flag_key,
      name: entity.name,
      description: entity.description,
      service_ref: entity.service_ref,
      enabled: entity.enabled,
      rollout_percentage: entity.rollout_percentage,
      target_users: entity.target_users,
      target_environments: entity.target_environments,
      conditions: entity.conditions,
      created_by: entity.created_by,
      updated_by: entity.updated_by,
      created_at: entity.created_at,
      updated_at: entity.updated_at,
    };
  }
}
