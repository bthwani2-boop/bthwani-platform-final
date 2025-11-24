import { Entity, PrimaryKey, Property, Enum } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { ScopeLevel, SensitivityLevel, OwnerRole, VariableStatus } from '../../domain';

/**
 * Runtime Variable Entity
 * Represents a configurable runtime variable with scoping and lifecycle management
 */
@Entity({ tableName: 'control_plane_runtime_vars' })
export class RuntimeVariableEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ type: 'varchar', length: 255, unique: true })
  var_key!: string;

  @Enum({ items: () => ScopeLevel, default: ScopeLevel.GLOBAL })
  scope: ScopeLevel = ScopeLevel.GLOBAL;

  @Property({ type: 'text' })
  default_value!: string;

  @Property({ type: 'text' })
  current_value!: string;

  @Property({ type: 'varchar', length: 50 })
  service_ref!: string;

  @Property({ type: 'text' })
  description!: string;

  @Enum({ items: () => VariableStatus, default: VariableStatus.DRAFT })
  status: VariableStatus = VariableStatus.DRAFT;

  @Enum({ items: () => SensitivityLevel, default: SensitivityLevel.LOW })
  sensitivity: SensitivityLevel = SensitivityLevel.LOW;

  @Enum({ items: () => OwnerRole, default: OwnerRole.TECH })
  owner_role: OwnerRole = OwnerRole.TECH;

  @Property({ type: 'varchar', length: 50, nullable: true })
  zone_scope?: string;

  @Property({ type: 'varchar', length: 50, nullable: true })
  city_scope?: string;

  @Property({ type: 'varchar', length: 50, nullable: true })
  region_scope?: string;

  @Property({ type: 'timestamp', nullable: true })
  effective_at?: Date;

  @Property({ type: 'timestamp', nullable: true })
  sunset_at?: Date;

  @Property({ type: 'int', nullable: true })
  ttl_days?: number;

  @Property({ type: 'varchar', length: 255 })
  created_by!: string;

  @Property({ type: 'varchar', length: 255 })
  updated_by!: string;

  @Property({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}
