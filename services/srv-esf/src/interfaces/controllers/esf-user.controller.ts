import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  Headers,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiHeader, ApiParam } from '@nestjs/swagger';
import { EsfRequestService } from '../services/esf-request.service';
import { EsfDonorProfileService } from '../services/esf-donor-profile.service';
import { EsfMatchingService } from '../services/esf-matching.service';
import { EsfChatService } from '../services/esf-chat.service';
import { CreateRequestDto } from '../dto/create-request.dto';
import { GetRequestDto } from '../dto/get-request.dto';
import { ListRequestsDto } from '../dto/list-requests.dto';
import { UpdateAvailabilityDto } from '../dto/update-availability.dto';
import { ListMatchesDto } from '../dto/list-matches.dto';
import { CreateMessageDto } from '../dto/create-message.dto';
import { ListMessagesDto } from '../dto/list-messages.dto';
import { CurrentUser } from '@core/decorators/current-user.decorator';
import { JwtPayload } from '@core/strategies/jwt.strategy';
import { RateLimit } from '@core/guards/rate-limit.guard';

@ApiTags('APP-USER')
@ApiBearerAuth()
@Controller('esf')
export class EsfUserController {
  constructor(
    private readonly requestService: EsfRequestService,
    private readonly donorProfileService: EsfDonorProfileService,
    private readonly matchingService: EsfMatchingService,
    private readonly chatService: EsfChatService,
  ) {}

  @Post('requests')
  @HttpCode(HttpStatus.CREATED)
  @RateLimit({ ttl: 60, limit: 5 })
  @ApiOperation({ summary: 'Create ESF request', operationId: 'esf_request_create' })
  @ApiHeader({ name: 'Idempotency-Key', required: true, description: 'Idempotency key for safely retrying requests.' })
  @ApiResponse({ status: 201, description: 'Request created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 409, description: 'Conflict' })
  @ApiResponse({ status: 429, description: 'Too Many Requests' })
  async createRequest(
    @Body() createDto: CreateRequestDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.requestService.createRequest(createDto, user.sub, idempotencyKey);
  }

  @Get('requests/:request_id')
  @ApiOperation({ summary: 'Get request details', operationId: 'esf_request_get' })
  @ApiParam({ name: 'request_id', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 200, description: 'Request details' })
  @ApiResponse({ status: 404, description: 'Request not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getRequest(
    @Param() params: GetRequestDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.requestService.getRequest(params.request_id, user.sub);
  }

  @Get('requests')
  @ApiOperation({ summary: 'List my requests', operationId: 'esf_requests_list' })
  @ApiResponse({ status: 200, description: 'List of requests' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async listRequests(
    @Query() query: ListRequestsDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.requestService.listRequests(user.sub, {
      ...(query.cursor !== undefined && { cursor: query.cursor }),
      ...(query.limit !== undefined && { limit: query.limit }),
      ...(query.status !== undefined && { status: query.status }),
    });
  }

  @Get('matches/inbox')
  @ApiOperation({ summary: 'Donor matches inbox', operationId: 'esf_donor_matches_inbox' })
  @ApiResponse({ status: 200, description: 'List of matches' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getMatchesInbox(
    @Query() query: ListMatchesDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.matchingService.getMatchesForDonor(user.sub, {
      ...(query.cursor !== undefined && { cursor: query.cursor }),
      ...(query.limit !== undefined && { limit: query.limit }),
    });
  }

  @Patch('me/availability')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update donor availability', operationId: 'esf_donor_availability_update' })
  @ApiHeader({ name: 'Idempotency-Key', required: true, description: 'Idempotency key for safely retrying requests.' })
  @ApiResponse({ status: 200, description: 'Availability updated' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 409, description: 'Conflict' })
  async updateAvailability(
    @Body() updateDto: UpdateAvailabilityDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.donorProfileService.updateAvailability(user.sub, updateDto, idempotencyKey);
  }

  @Get('me/profile')
  @ApiOperation({ summary: 'Get ESF donor profile', operationId: 'esf_me_profile_get' })
  @ApiResponse({ status: 200, description: 'Donor profile' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getProfile(@CurrentUser() user: JwtPayload): Promise<unknown> {
    return this.donorProfileService.getProfile(user.sub);
  }

  @Get('requests/:request_id/messages')
  @ApiOperation({ summary: 'List chat messages', operationId: 'esf_request_messages_list' })
  @ApiParam({ name: 'request_id', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 200, description: 'List of messages' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Request not found' })
  async listMessages(
    @Param() params: GetRequestDto,
    @Query() query: ListMessagesDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.chatService.getMessages(params.request_id, user.sub, query);
  }

  @Post('requests/:request_id/messages')
  @HttpCode(HttpStatus.CREATED)
  @RateLimit({ ttl: 60, limit: 20 })
  @ApiOperation({ summary: 'Send chat message', operationId: 'esf_request_message_create' })
  @ApiParam({ name: 'request_id', type: 'string', format: 'uuid' })
  @ApiHeader({ name: 'Idempotency-Key', required: true, description: 'Idempotency key for safely retrying requests.' })
  @ApiResponse({ status: 201, description: 'Message sent' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Request not found' })
  @ApiResponse({ status: 409, description: 'Conflict' })
  @ApiResponse({ status: 429, description: 'Too Many Requests' })
  async createMessage(
    @Param() params: GetRequestDto,
    @Body() createDto: CreateMessageDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.chatService.createMessage(params.request_id, user.sub, createDto, idempotencyKey);
  }

  @Patch('matches/:match_id/accept')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ ttl: 60, limit: 10 })
  @ApiOperation({ summary: 'Accept match', operationId: 'esf_match_accept' })
  @ApiParam({ name: 'match_id', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 200, description: 'Match accepted' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Match not found' })
  @ApiResponse({ status: 429, description: 'Too Many Requests' })
  async acceptMatch(
    @Param('match_id') matchId: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.matchingService.acceptMatch(matchId, user.sub);
  }

  @Patch('matches/:match_id/decline')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ ttl: 60, limit: 10 })
  @ApiOperation({ summary: 'Decline match', operationId: 'esf_match_decline' })
  @ApiParam({ name: 'match_id', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 200, description: 'Match declined' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Match not found' })
  @ApiResponse({ status: 429, description: 'Too Many Requests' })
  async declineMatch(
    @Param('match_id') matchId: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    return this.matchingService.declineMatch(matchId, user.sub);
  }
}
