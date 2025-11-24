import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Headers,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SndRequestCommandService } from '../../application/services/request-command.service';
import { SndRequestQueryService } from '../../application/services/request-query.service';
import { SndChatService } from '../../application/services/chat.service';
import { CreateRequestDto } from '../../application/dto/requests/create-request.dto';
import { ListRequestsDto } from '../../application/dto/requests/list-requests.dto';
import { UpdateRequestStatusDto } from '../../application/dto/requests/update-request-status.dto';
import { CreateChatMessageDto } from '../../application/dto/chat/create-message.dto';
import { ListChatMessagesDto } from '../../application/dto/chat/list-messages.dto';
import { CurrentUser } from '@core/decorators/current-user.decorator';
import { JwtPayload } from '@core/strategies/jwt.strategy';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';

@ApiTags('APP-USER')
@Controller('api/snd/requests')
@UseGuards(JwtAuthGuard)
export class SndUserController {
  constructor(
    private readonly requestCommandService: SndRequestCommandService,
    private readonly requestQueryService: SndRequestQueryService,
    private readonly chatService: SndChatService,
  ) {}

  @Post()
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Create SND request',
    operationId: 'snd_requests_create',
    description: 'Create a new specialized service request. Requires Idempotency-Key header.'
  })
  @ApiResponse({ status: 201, description: 'Request created successfully' })
  async createRequest(
    @Body() createDto: CreateRequestDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.requestCommandService.createRequest(user.sub, createDto, idempotencyKey);
  }

  @Get()
  @ApiOperation({ 
    summary: 'List user requests',
    operationId: 'snd_requests_list_user',
    description: 'List SND requests for the authenticated user'
  })
  @ApiResponse({ status: 200, description: 'Requests list' })
  async listRequests(@Query() query: ListRequestsDto, @CurrentUser() user: JwtPayload) {
    return this.requestQueryService.findRequestsByRequester(user.sub, query);
  }

  @Get(':request_id')
  @ApiOperation({ 
    summary: 'Get request details',
    operationId: 'snd_request_get_user',
    description: 'Get SND request details (accessible by requester or provider)'
  })
  @ApiResponse({ status: 200, description: 'Request details' })
  @ApiResponse({ status: 404, description: 'Request not found' })
  async getRequest(@Param('request_id') requestId: string, @CurrentUser() user: JwtPayload) {
    return this.requestQueryService.findRequest(requestId, user.sub);
  }

  @Post(':request_id')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Update request status',
    operationId: 'snd_request_status_update'
  })
  @ApiResponse({ status: 200, description: 'Status updated successfully' })
  @ApiResponse({ status: 404, description: 'Request not found' })
  async updateStatus(
    @Param('request_id') requestId: string,
    @Body() updateDto: UpdateRequestStatusDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.requestCommandService.updateStatus(requestId, user.sub, updateDto);
  }


  @Get(':request_id/messages')
  @ApiOperation({ 
    summary: 'List chat messages',
    operationId: 'snd_messages_list',
    description: 'List chat messages for a request (requester, provider, or support)'
  })
  @ApiResponse({ status: 200, description: 'Chat messages list' })
  async listMessages(
    @Param('request_id') requestId: string,
    @Query() query: ListChatMessagesDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.chatService.getMessages(requestId, user.sub, query);
  }

  @Post(':request_id/messages')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Send chat message',
    operationId: 'snd_message_create',
    description: 'Send a chat message (encrypted with AES-256-GCM, phone/link masked). Only for participants (requester or provider).'
  })
  @ApiResponse({ status: 201, description: 'Message sent successfully' })
  async createMessage(
    @Param('request_id') requestId: string,
    @Body() createDto: CreateChatMessageDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.chatService.createMessage(requestId, user.sub, createDto, idempotencyKey);
  }
}
