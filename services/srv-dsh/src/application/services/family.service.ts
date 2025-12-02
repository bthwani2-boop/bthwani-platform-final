import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  FamilyAccountRepository,
  FamilyMemberRepository,
  UserSubscriptionRepository,
} from '../../../infrastructure/repositories';
import {
  FamilyAccount,
  FamilySubscriptionStatus,
  FamilyPointsMode,
} from '../../../infrastructure/entities/family-account.entity';
import {
  FamilyMember,
  FamilyMemberRole,
  FamilyMemberStatus,
} from '../../../infrastructure/entities/family-member.entity';
import { SubscriptionTier, SubscriptionStatus } from '../../../infrastructure/entities/user-subscription.entity';

export interface CreateFamilyRequest {
  familyName: string;
  pointsMode?: FamilyPointsMode;
  maxMembers?: number;
}

export interface InviteFamilyMemberRequest {
  userId: string;
  role?: FamilyMemberRole;
}

@Injectable()
export class FamilyService {
  constructor(
    private readonly familyAccountRepository: FamilyAccountRepository,
    private readonly familyMemberRepository: FamilyMemberRepository,
    private readonly userSubscriptionRepository: UserSubscriptionRepository,
    private readonly configService: ConfigService,
  ) {}

  async createFamily(ownerUserId: string, request: CreateFamilyRequest): Promise<FamilyAccount> {
    // Check if user already has a family
    const existingFamily = await this.familyAccountRepository.findActiveByOwnerId(ownerUserId);
    if (existingFamily) {
      throw new ConflictException('User already owns a family account');
    }

    // Check if user is already a member of another family
    const existingMembership = await this.familyMemberRepository.findActiveByUserId(ownerUserId);
    if (existingMembership) {
      throw new ConflictException('User is already a member of another family');
    }

    // Validate max members
    const defaultMaxMembers = this.configService.get<number>('VAR_DSH_SUB_USER_FAMILY_MAX_MEMBERS', 10);
    const maxMembers = Math.min(request.maxMembers || defaultMaxMembers, defaultMaxMembers);

    // Create family account
    const family = await this.familyAccountRepository.create({
      familyName: request.familyName,
      ownerUserId,
      pointsMode: request.pointsMode || FamilyPointsMode.SHARED,
      maxMembers,
      currentMembers: 1, // Owner counts as a member
      subscriptionStatus: FamilySubscriptionStatus.ACTIVE,
      subscriptionStartedAt: new Date(),
    });

    // Add owner as a member
    await this.familyMemberRepository.create({
      familyId: family.id,
      userId: ownerUserId,
      role: FamilyMemberRole.OWNER,
      status: FamilyMemberStatus.ACTIVE,
      joinedAt: new Date(),
    });

    // Update user's subscription to family tier
    await this.userSubscriptionRepository.create({
      userId: ownerUserId,
      tier: SubscriptionTier.FAMILY,
      status: SubscriptionStatus.ACTIVE,
      source: 'paid', // This would be validated with payment
      familyId: family.id,
      startedAt: new Date(),
    });

    return family;
  }

  async getFamilyDetails(familyId: string, userId: string): Promise<FamilyAccount & { members: FamilyMember[] }> {
    // Check if user has access to this family
    const membership = await this.familyMemberRepository.findActiveByUserId(userId);
    if (!membership || membership.familyId !== familyId) {
      throw new NotFoundException('Family not found or access denied');
    }

    const family = await this.familyAccountRepository.findById(familyId);
    if (!family) {
      throw new NotFoundException('Family not found');
    }

    const members = await this.familyMemberRepository.findActiveByFamilyId(familyId);

    return { ...family, members };
  }

  async inviteMember(familyId: string, inviterUserId: string, request: InviteFamilyMemberRequest): Promise<FamilyMember> {
    // Check if inviter has permission
    const inviterMembership = await this.familyMemberRepository.findActiveByUserId(inviterUserId);
    if (!inviterMembership || inviterMembership.familyId !== familyId || !inviterMembership.canInviteMembers) {
      throw new BadRequestException('No permission to invite members');
    }

    // Check family capacity
    const family = await this.familyAccountRepository.findById(familyId);
    if (!family || !family.canAddMembers) {
      throw new BadRequestException('Family is at maximum capacity');
    }

    // Check if user is already in a family
    const existingMembership = await this.familyMemberRepository.findActiveByUserId(request.userId);
    if (existingMembership) {
      throw new ConflictException('User is already a member of another family');
    }

    // Check if user is already invited to this family
    const existingInvite = await this.familyMemberRepository.isUserInFamily(request.userId, familyId);
    if (existingInvite) {
      throw new ConflictException('User is already invited to this family');
    }

    // Create invitation
    return this.familyMemberRepository.create({
      familyId,
      userId: request.userId,
      role: request.role || FamilyMemberRole.MEMBER,
      status: FamilyMemberStatus.PENDING,
      invitedByUserId: inviterUserId,
    });
  }

  async acceptInvitation(memberId: string, userId: string): Promise<FamilyMember> {
    const member = await this.familyMemberRepository.findById(memberId);
    if (!member || member.userId !== userId || member.status !== FamilyMemberStatus.PENDING) {
      throw new NotFoundException('Invitation not found or already processed');
    }

    // Check if user can join (not already in another family)
    const existingMembership = await this.familyMemberRepository.findActiveByUserId(userId);
    if (existingMembership) {
      throw new ConflictException('User is already a member of another family');
    }

    // Accept invitation
    const acceptedMember = await this.familyMemberRepository.acceptInvitation(memberId);

    // Update family member count
    await this.familyAccountRepository.incrementMembersCount(member.familyId);

    // Create family subscription for the user
    const family = await this.familyAccountRepository.findById(member.familyId);
    if (family) {
      await this.userSubscriptionRepository.create({
        userId,
        tier: SubscriptionTier.FAMILY,
        status: SubscriptionStatus.ACTIVE,
        source: 'family_member',
        familyId: member.familyId,
        startedAt: new Date(),
      });
    }

    return acceptedMember;
  }

  async rejectInvitation(memberId: string, userId: string): Promise<void> {
    const member = await this.familyMemberRepository.findById(memberId);
    if (!member || member.userId !== userId || member.status !== FamilyMemberStatus.PENDING) {
      throw new NotFoundException('Invitation not found');
    }

    await this.familyMemberRepository.rejectInvitation(memberId);
  }

  async removeMember(familyId: string, removerUserId: string, memberUserId: string): Promise<void> {
    // Check remover permissions
    const removerMembership = await this.familyMemberRepository.findActiveByUserId(removerUserId);
    if (!removerMembership || removerMembership.familyId !== familyId) {
      throw new BadRequestException('Access denied');
    }

    // Find member to remove
    const memberToRemove = await this.familyMemberRepository.findByUserId(memberUserId)
      .then(members => members.find(m => m.familyId === familyId && m.status === FamilyMemberStatus.ACTIVE));

    if (!memberToRemove) {
      throw new NotFoundException('Member not found in family');
    }

    // Check if remover can remove this member
    if (removerUserId !== memberUserId && !removerMembership.canManageMembers) {
      throw new BadRequestException('No permission to remove this member');
    }

    // Cannot remove owner
    if (memberToRemove.role === FamilyMemberRole.OWNER) {
      throw new BadRequestException('Cannot remove family owner');
    }

    // Remove member
    await this.familyMemberRepository.removeMember(memberToRemove.id);

    // Update family member count
    await this.familyAccountRepository.decrementMembersCount(familyId);

    // Cancel family subscription for the removed member
    const userSubscription = await this.userSubscriptionRepository.findActiveByUserId(memberUserId);
    if (userSubscription?.tier === SubscriptionTier.FAMILY) {
      await this.userSubscriptionRepository.update(userSubscription.id, {
        status: SubscriptionStatus.CANCELLED,
      });

      // Create basic subscription
      await this.userSubscriptionRepository.create({
        userId: memberUserId,
        tier: SubscriptionTier.BASIC,
        status: SubscriptionStatus.ACTIVE,
        source: 'manual',
        startedAt: new Date(),
      });
    }
  }

  async changeMemberRole(
    familyId: string,
    changerUserId: string,
    memberUserId: string,
    newRole: FamilyMemberRole,
  ): Promise<FamilyMember> {
    // Check changer permissions (only owner can change roles)
    const changerMembership = await this.familyMemberRepository.findActiveByUserId(changerUserId);
    if (!changerMembership || changerMembership.familyId !== familyId || !changerMembership.isOwner) {
      throw new BadRequestException('Only family owner can change member roles');
    }

    // Find member
    const member = await this.familyMemberRepository.findByUserId(memberUserId)
      .then(members => members.find(m => m.familyId === familyId && m.status === FamilyMemberStatus.ACTIVE));

    if (!member) {
      throw new NotFoundException('Member not found in family');
    }

    // Cannot change owner's role
    if (member.role === FamilyMemberRole.OWNER) {
      throw new BadRequestException('Cannot change owner role');
    }

    return this.familyMemberRepository.changeRole(member.id, newRole);
  }

  async getFamilyPoints(familyId: string, userId: string): Promise<{ balance: number; mode: FamilyPointsMode }> {
    // Check access
    const membership = await this.familyMemberRepository.findActiveByUserId(userId);
    if (!membership || membership.familyId !== familyId) {
      throw new NotFoundException('Family not found or access denied');
    }

    const family = await this.familyAccountRepository.findById(familyId);
    if (!family) {
      throw new NotFoundException('Family not found');
    }

    return {
      balance: family.pointsBalance,
      mode: family.pointsMode,
    };
  }

  async leaveFamily(familyId: string, userId: string): Promise<void> {
    const member = await this.familyMemberRepository.findByUserId(userId)
      .then(members => members.find(m => m.familyId === familyId && m.status === FamilyMemberStatus.ACTIVE));

    if (!member) {
      throw new NotFoundException('Not a member of this family');
    }

    // Owner cannot leave family
    if (member.role === FamilyMemberRole.OWNER) {
      throw new BadRequestException('Family owner cannot leave the family');
    }

    await this.removeMember(familyId, userId, userId);
  }

  async getPendingInvitations(userId: string): Promise<FamilyMember[]> {
    return this.familyMemberRepository.findPendingInvitations(userId);
  }

  async getFamilyStats(familyId: string): Promise<any> {
    const [family, memberStats] = await Promise.all([
      this.familyAccountRepository.findById(familyId),
      this.familyMemberRepository.getMemberStats(familyId),
    ]);

    if (!family) {
      throw new NotFoundException('Family not found');
    }

    return {
      family: {
        id: family.id,
        name: family.familyName,
        pointsBalance: family.pointsBalance,
        monthlyDiscountUsed: family.monthlyDiscountUsed,
        pointsMode: family.pointsMode,
      },
      members: memberStats,
    };
  }
}
