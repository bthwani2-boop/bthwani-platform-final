import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../infrastructure/guards/jwt-auth.guard';
import { FamilyService } from '../../../application/services/family.service';
import {
  CreateFamilyDto,
  FamilyWithMembersDto,
  FamilyPointsDto,
  FamilyStatsDto,
  InviteFamilyMemberDto,
  ChangeFamilyMemberRoleDto,
  FamilyMemberDto,
} from '../dto/family.dto';

@ApiTags('Family')
@Controller('api/dls/families')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DshFamilyController {
  constructor(private readonly familyService: FamilyService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new family account' })
  @ApiResponse({ status: 201, type: FamilyWithMembersDto })
  async createFamily(
    @Request() req,
    @Body() createFamilyDto: CreateFamilyDto,
  ): Promise<FamilyWithMembersDto> {
    return this.familyService.createFamily(req.user.id, createFamilyDto);
  }

  @Get(':familyId')
  @ApiOperation({ summary: 'Get family details with members' })
  @ApiResponse({ status: 200, type: FamilyWithMembersDto })
  async getFamilyDetails(
    @Request() req,
    @Param('familyId') familyId: string,
  ): Promise<FamilyWithMembersDto> {
    return this.familyService.getFamilyDetails(familyId, req.user.id);
  }

  @Post(':familyId/members')
  @ApiOperation({ summary: 'Invite a member to the family' })
  @ApiResponse({ status: 201, type: FamilyMemberDto })
  async inviteMember(
    @Request() req,
    @Param('familyId') familyId: string,
    @Body() inviteDto: InviteFamilyMemberDto,
  ): Promise<FamilyMemberDto> {
    return this.familyService.inviteMember(familyId, req.user.id, inviteDto);
  }

  @Post('invitations/:memberId/accept')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Accept family invitation' })
  @ApiResponse({ status: 200, type: FamilyMemberDto })
  async acceptInvitation(
    @Request() req,
    @Param('memberId') memberId: string,
  ): Promise<FamilyMemberDto> {
    return this.familyService.acceptInvitation(memberId, req.user.id);
  }

  @Post('invitations/:memberId/reject')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reject family invitation' })
  @ApiResponse({ status: 200 })
  async rejectInvitation(
    @Request() req,
    @Param('memberId') memberId: string,
  ): Promise<void> {
    return this.familyService.rejectInvitation(memberId, req.user.id);
  }

  @Delete(':familyId/members/:userId')
  @ApiOperation({ summary: 'Remove a member from the family' })
  @ApiResponse({ status: 200 })
  async removeMember(
    @Request() req,
    @Param('familyId') familyId: string,
    @Param('userId') userId: string,
  ): Promise<void> {
    return this.familyService.removeMember(familyId, req.user.id, userId);
  }

  @Put(':familyId/members/:userId/role')
  @ApiOperation({ summary: 'Change member role in the family' })
  @ApiResponse({ status: 200, type: FamilyMemberDto })
  async changeMemberRole(
    @Request() req,
    @Param('familyId') familyId: string,
    @Param('userId') userId: string,
    @Body() changeRoleDto: ChangeFamilyMemberRoleDto,
  ): Promise<FamilyMemberDto> {
    return this.familyService.changeMemberRole(familyId, req.user.id, userId, changeRoleDto.newRole);
  }

  @Get(':familyId/points')
  @ApiOperation({ summary: 'Get family points balance' })
  @ApiResponse({ status: 200, type: FamilyPointsDto })
  async getFamilyPoints(
    @Request() req,
    @Param('familyId') familyId: string,
  ): Promise<FamilyPointsDto> {
    return this.familyService.getFamilyPoints(familyId, req.user.id);
  }

  @Post(':familyId/points/redeem')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Redeem family points' })
  @ApiResponse({ status: 200 })
  async redeemFamilyPoints(
    @Request() req,
    @Param('familyId') familyId: string,
    @Body() redeemDto: { pointsToRedeem: number; orderId?: string },
  ): Promise<void> {
    // This would typically be handled by the rewards service
    // For now, we'll leave it as a placeholder
    throw new Error('Not implemented - use rewards controller');
  }

  @Post(':familyId/leave')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Leave the family' })
  @ApiResponse({ status: 200 })
  async leaveFamily(
    @Request() req,
    @Param('familyId') familyId: string,
  ): Promise<void> {
    return this.familyService.leaveFamily(familyId, req.user.id);
  }

  @Get('invitations/pending')
  @ApiOperation({ summary: 'Get pending family invitations' })
  @ApiResponse({ status: 200, type: [FamilyMemberDto] })
  async getPendingInvitations(@Request() req): Promise<FamilyMemberDto[]> {
    return this.familyService.getPendingInvitations(req.user.id);
  }

  @Get(':familyId/stats')
  @ApiOperation({ summary: 'Get family statistics' })
  @ApiResponse({ status: 200, type: FamilyStatsDto })
  async getFamilyStats(
    @Request() req,
    @Param('familyId') familyId: string,
  ): Promise<FamilyStatsDto> {
    return this.familyService.getFamilyStats(familyId);
  }
}
