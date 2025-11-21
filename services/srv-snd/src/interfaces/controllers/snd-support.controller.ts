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
import { SndChatService } from '../services/chat.service';
import { ListSupportCasesDto } from '../dto/support/list-cases.dto';
import { ApplySupportActionDto } from '../dto/support/apply-action.dto';
import { CurrentUser } from '../../../core/decorators/current-user.decorator';
import { JwtPayload } from '../../../core/strategies/jwt.strategy';
import { JwtAuthGuard } from '../../../core/guards/jwt-auth.guard';
import { RbacGuard } from '../../../core/guards/rbac.guard';
import { StepUpGuard } from '../../../core/guards/step-up.guard';
import { IdempotencyGuard } from '../../../core/guards/idempotency.guard';

@ApiTags('DASH-SUPPORT')
@Controller('api/snd/support')
@UseGuards(JwtAuthGuard, RbacGuard)
export class SndSupportController {
  constructor(
    private readonly requestQueryService: SndRequestQueryService,
    private readonly chatService: SndChatService,
  ) {}

  @Get('cases')
  @ApiOperation({ 
    summary: 'List support cases',
    operationId: 'snd_support_cases_list',
    description: 'List SND support cases (support only)'
  })
  @ApiResponse({ status: 200, description: 'Support cases list' })
  async listCases(@Query() query: ListSupportCasesDto) {
    return this.requestQueryService.findSupportCases(query);
  }

  @Get('cases/:case_id')
  @ApiOperation({ 
    summary: 'Get case details',
    operationId: 'snd_support_case_detail',
    description: 'Get support case details with audit messages (support only)'
  })
  @ApiResponse({ status: 200, description: 'Case details with chat messages' })
  @ApiResponse({ status: 404, description: 'Case not found' })
  async getCase(@Param('case_id') caseId: string) {
    const request = await this.requestQueryService.findRequest(caseId, 'system');
    const messages = await this.chatService.getAuditMessages(caseId);
    return {
      request,
      messages,
    };
  }

  @Post('actions')
  @UseGuards(IdempotencyGuard, StepUpGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Apply support action',
    operationId: 'snd_support_action_apply',
    description: 'Apply support action (discount, cancel, reroute, manual close, escalate). Step-up required for sensitive operations.'
  })
  @ApiResponse({ status: 200, description: 'Action applied successfully' })
  @ApiResponse({ status: 404, description: 'Request not found' })
  async applyAction(
    @Body() actionDto: ApplySupportActionDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return { message: 'Support action endpoint - to be implemented', dto: actionDto };
  }
}
