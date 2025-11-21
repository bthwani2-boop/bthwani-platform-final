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
import { SndRequestQueryService } from '../services/request-query.service';
import { SndRequestCommandService } from '../services/request-command.service';
import { SndChatService } from '../services/chat.service';
import { SndProofCloseService } from '../services/proof-close.service';
import { ListRequestsDto } from '../dto/requests/list-requests.dto';
import { AcceptRequestDto } from '../dto/captain/accept-request.dto';
import { UpdateRequestStatusDto } from '../dto/requests/update-request-status.dto';
import { CreateChatMessageDto } from '../dto/chat/create-message.dto';
import { ListChatMessagesDto } from '../dto/chat/list-messages.dto';
import { CurrentUser } from '../../../core/decorators/current-user.decorator';
import { JwtPayload } from '../../../core/strategies/jwt.strategy';
import { JwtAuthGuard } from '../../../core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '../../../core/guards/idempotency.guard';

@ApiTags('APP-CAPTAIN')
@Controller('api/snd/captain/requests')
@UseGuards(JwtAuthGuard)
export class SndCaptainController {
  constructor(
    private readonly requestQueryService: SndRequestQueryService,
    private readonly requestCommandService: SndRequestCommandService,
    private readonly chatService: SndChatService,
    private readonly proofCloseService: SndProofCloseService,
  ) {}

  @Get()
  @ApiOperation({ 
    summary: 'List instant requests for captain',
    operationId: 'snd_requests_list_captain',
    description: 'List instant requests available for captain (instant type only)'
  })
  @ApiResponse({ status: 200, description: 'Requests list' })
  async listRequests(@Query() query: ListRequestsDto, @CurrentUser() user: JwtPayload) {
    return this.requestQueryService.findRequestsByCaptain(user.sub, query);
  }

  @Get(':request_id')
  @ApiOperation({ 
    summary: 'Get request details',
    operationId: 'snd_request_get_captain',
    description: 'Get instant request details for captain'
  })
  @ApiResponse({ status: 200, description: 'Request details' })
  @ApiResponse({ status: 404, description: 'Request not found' })
  async getRequest(@Param('request_id') requestId: string, @CurrentUser() user: JwtPayload) {
    return this.requestQueryService.findRequest(requestId, user.sub);
  }

  @Post(':request_id/accept')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Accept instant request',
    operationId: 'snd_request_accept_captain',
    description: 'Accept an instant request (captain only)'
  })
  @ApiResponse({ status: 200, description: 'Request accepted successfully' })
  @ApiResponse({ status: 400, description: 'Invalid request type or status' })
  @ApiResponse({ status: 404, description: 'Request not found' })
  async acceptRequest(
    @Param('request_id') requestId: string,
    @Body() acceptDto: AcceptRequestDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.requestCommandService.acceptRequest(requestId, user.sub);
  }

  @Post(':request_id/status')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Update request status',
    operationId: 'snd_request_status_update_captain',
    description: 'Update request status (captain only)'
  })
  @ApiResponse({ status: 200, description: 'Status updated successfully' })
  async updateStatus(
    @Param('request_id') requestId: string,
    @Body() updateDto: UpdateRequestStatusDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.requestCommandService.updateStatus(requestId, user.sub, updateDto);
  }

  @Post(':request_id/close-code')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Generate close code',
    operationId: 'snd_request_generate_close_code',
    description: 'Generate 6-digit close code for instant request (captain only)'
  })
  @ApiResponse({ status: 200, description: 'Close code generated successfully' })
  @ApiResponse({ status: 400, description: 'Invalid request type or already closed' })
  @ApiResponse({ status: 404, description: 'Request not found' })
  async generateCloseCode(
    @Param('request_id') requestId: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return { close_code: await this.proofCloseService.generateCloseCode(requestId, user.sub) };
  }

  @Get(':request_id/messages')
  @ApiOperation({ 
    summary: 'List chat messages',
    operationId: 'snd_messages_list_captain',
    description: 'List chat messages for a request (captain)'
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
    operationId: 'snd_message_create_captain',
    description: 'Send a chat message (captain)'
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
