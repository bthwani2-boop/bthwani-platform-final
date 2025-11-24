import { Entity, PrimaryKey, Property, Enum } from '@mikro-orm/core';

export enum SndConfigScope {
  GLOBAL = 'global',
  REGION = 'region',
  CITY = 'city',
}

/**
 * SND Configuration Entity
 */
@Entity({ tableName: 'snd_configs' })
export class SndConfigEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string;

  @Property({ length: 100 })
  key: string;

  @Property({ type: 'text' })
  value: string;

  @Enum({ items: () => SndConfigScope })
  scope: SndConfigScope;

  @Property({ length: 100, nullable: true })
  region?: string | null;

  @Property({ length: 100, nullable: true })
  city?: string | null;

  @Property({ type: 'text', nullable: true })
  description?: string | null;

  // Audit timestamps
  @Property()
  created_at: Date = new Date();

  @Property({ onUpdate: () => new Date() })
  updated_at: Date = new Date();

  constructor(
    key: string,
    value: string,
    scope: SndConfigScope,
  ) {
    this.key = key;
    this.value = value;
    this.scope = scope;
  }
}
