import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  Headers,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { CurrentUser } from '@core/decorators/current-user.decorator';
import { JwtPayload } from '@core/strategies/jwt.strategy';
import { SndRequestQueryService } from '../../application/services/request-query.service';
import { SndRequestCommandService } from '../../application/services/request-command.service';
import { SndChatService } from '../../application/services/chat.service';
import { SndProviderService } from '../../application/services/provider.service';
import { SndCompletionService } from '../../application/services/completion.service';
import { ListRequestsDto } from '../../application/dto/requests/list-requests.dto';
import { UpdateRequestStatusDto } from '../../application/dto/requests/update-request-status.dto';
import { CreateChatMessageDto } from '../../application/dto/chat/create-message.dto';
import { ListChatMessagesDto } from '../../application/dto/chat/list-messages.dto';

@ApiTags('SND Provider')
@Controller('api/snd/provider')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SndProviderController {
  constructor(
    private readonly requestQueryService: SndRequestQueryService,
    private readonly requestCommandService: SndRequestCommandService,
    private readonly chatService: SndChatService,
    private readonly providerService: SndProviderService,
    private readonly completionService: SndCompletionService,
  ) {}

  @Get('requests')
  @ApiOperation({ summary: 'List available specialized requests for provider' })
  @ApiResponse({ status: 200, description: 'List of requests' })
  async listRequests(@CurrentUser() user: JwtPayload, @Query() query: ListRequestsDto) {
    // Get provider by user_id
    const provider = await this.providerService.getProviderByUserId(user.sub);
    if (!provider) {
      throw new Error('Provider not found for user');
    }

    // Get pending specialized requests
    const result = await this.requestQueryService.findPendingSpecializedRequests({
      categoryId: query.categoryId,
      cursor: query.cursor,
      limit: query.limit,
    });

    // Filter by provider's categories if applicable
    if (provider.category_ids && provider.category_ids.length > 0) {
      result.items = result.items.filter(
        (req) => !req.category_id || provider.category_ids?.includes(req.category_id),
      );
    }

    return result;
  }

  @Get('requests/:request_id')
  @ApiOperation({ summary: 'Get specialized request details' })
  @ApiResponse({ status: 200, description: 'Request details' })
  async getRequest(@Param('request_id') requestId: string, @CurrentUser() user: JwtPayload) {
    return this.requestQueryService.findRequest(requestId, user.sub);
  }

  @Post('requests/:request_id/accept')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Accept specialized request' })
  @ApiResponse({ status: 200, description: 'Request accepted' })
  async acceptRequest(
    @Param('request_id') requestId: string,
    @CurrentUser() user: JwtPayload,
    @Headers('idempotency-key') idempotencyKey: string,
  ) {
    // Get provider by user_id
    const provider = await this.providerService.getProviderByUserId(user.sub);
    if (!provider) {
      throw new Error('Provider not found for user');
    }

    if (!provider.is_active || !provider.is_verified) {
      throw new Error('Provider is not active or verified');
    }

    return this.requestCommandService.acceptRequest(requestId, provider.id);
  }

  @Patch('requests/:request_id/status')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update request status' })
  @ApiResponse({ status: 200, description: 'Status updated' })
  async updateStatus(
    @Param('request_id') requestId: string,
    @Body() updateDto: UpdateRequestStatusDto,
    @CurrentUser() user: JwtPayload,
    @Headers('idempotency-key') idempotencyKey: string,
  ) {
    return this.requestCommandService.updateStatus(requestId, user.sub, updateDto);
  }

  @Get('requests/:request_id/messages')
  @ApiOperation({ summary: 'Get chat messages for request' })
  @ApiResponse({ status: 200, description: 'List of messages' })
  async getMessages(
    @Param('request_id') requestId: string,
    @Query() query: ListChatMessagesDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.chatService.getMessages(requestId, user.sub, query);
  }

  @Post('requests/:request_id/messages')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Send chat message' })
  @ApiResponse({ status: 201, description: 'Message sent' })
  async sendMessage(
    @Param('request_id') requestId: string,
    @Body() createDto: CreateChatMessageDto,
    @CurrentUser() user: JwtPayload,
    @Headers('idempotency-key') idempotencyKey: string,
  ) {
    return this.chatService.createMessage(requestId, user.sub, createDto, idempotencyKey);
  }

  @Post('requests/:request_id/complete')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Complete specialized service request (Provider)' })
  @ApiResponse({ status: 200, description: 'Request completed' })
  async completeRequest(
    @Param('request_id') requestId: string,
    @CurrentUser() user: JwtPayload,
    @Headers('idempotency-key') idempotencyKey: string,
  ) {
    // Get provider by user_id
    const provider = await this.providerService.getProviderByUserId(user.sub);
    if (!provider) {
      throw new Error('Provider not found for user');
    }

    return this.completionService.completeByProvider(requestId, provider.id);
  }
}
