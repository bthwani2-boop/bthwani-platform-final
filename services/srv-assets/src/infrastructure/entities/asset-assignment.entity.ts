import { Entity, PrimaryKey, Property, Index, Enum, ManyToOne } from '@mikro-orm/core';
import { randomUUID } from 'crypto';
import { AssignmentStatus } from '../../domain';
import { AssetEntity } from './asset.entity';

@Entity({ tableName: 'assets_assignments' })
@Index({ properties: ['asset_id', 'assigned_from'] })
@Index({ properties: ['employee_id'] })
export class AssetAssignmentEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @ManyToOne(() => AssetEntity)
  asset!: AssetEntity;

  @Property({ type: 'uuid' })
  asset_id!: string;

  @Property({ type: 'uuid', nullable: true })
  employee_id?: string;

  @Property({ type: 'varchar', length: 100, nullable: true })
  department?: string;

  @Property({ type: 'date' })
  assigned_from!: Date;

  @Property({ type: 'date', nullable: true })
  assigned_to?: Date;

  @Enum(() => AssignmentStatus)
  status: AssignmentStatus = AssignmentStatus.ACTIVE;

  @Property({ type: 'text', nullable: true })
  notes?: string;

  @Property({ type: 'timestamp', default: 'now()' })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', default: 'now()', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}

