import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index, Unique, Check } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

export enum FamilyMemberRole {
  OWNER = 'owner',
  ADMIN = 'admin',
  MEMBER = 'member'
}

export enum FamilyMemberStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING = 'pending',
  REMOVED = 'removed'
}

@Entity('family_members')
@Unique(['familyId', 'userId'])
@Check(`"role" IN ('owner', 'admin', 'member')`)
@Check(`"status" IN ('active', 'inactive', 'pending', 'removed')`)
export class FamilyMember {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty()
  id: string;

  @Column('uuid', { name: 'family_id' })
  @Index()
  @ApiProperty()
  familyId: string;

  @Column('uuid', { name: 'user_id' })
  @Index()
  @ApiProperty()
  userId: string;

  @Column({
    type: 'enum',
    enum: FamilyMemberRole,
    default: FamilyMemberRole.MEMBER
  })
  @ApiProperty({ enum: FamilyMemberRole })
  role: FamilyMemberRole;

  @Column({
    type: 'enum',
    enum: FamilyMemberStatus,
    default: FamilyMemberStatus.PENDING
  })
  @ApiProperty({ enum: FamilyMemberStatus })
  status: FamilyMemberStatus;

  @Column('timestamp', { name: 'invited_at', default: () => 'NOW()' })
  @ApiProperty()
  invitedAt: Date;

  @Column('timestamp', { name: 'joined_at', nullable: true })
  @ApiProperty({ nullable: true })
  joinedAt?: Date;

  @Column('timestamp', { name: 'last_activity_at', nullable: true })
  @ApiProperty({ nullable: true })
  lastActivityAt?: Date;

  @Column('uuid', { name: 'invited_by_user_id', nullable: true })
  @ApiProperty({ nullable: true })
  invitedByUserId?: string;

  @Column('jsonb', { name: 'permissions', nullable: true })
  @ApiProperty({ nullable: true })
  permissions?: Record<string, any>;

  @Column('jsonb', { name: 'metadata', nullable: true })
  @ApiProperty({ nullable: true })
  metadata?: Record<string, any>;

  @CreateDateColumn({ name: 'created_at' })
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  @ApiProperty()
  updatedAt: Date;

  // Virtual properties
  get isOwner(): boolean {
    return this.role === FamilyMemberRole.OWNER;
  }

  get isAdmin(): boolean {
    return this.role === FamilyMemberRole.ADMIN || this.role === FamilyMemberRole.OWNER;
  }

  get isActive(): boolean {
    return this.status === FamilyMemberStatus.ACTIVE;
  }

  get isPending(): boolean {
    return this.status === FamilyMemberStatus.PENDING;
  }

  get canManageMembers(): boolean {
    return this.isOwner || this.isAdmin;
  }

  get canInviteMembers(): boolean {
    return this.isOwner || this.isAdmin;
  }

  get canManagePoints(): boolean {
    return this.isOwner || this.isAdmin;
  }

  get canViewFamilyAnalytics(): boolean {
    return this.isOwner || this.isAdmin;
  }
}
