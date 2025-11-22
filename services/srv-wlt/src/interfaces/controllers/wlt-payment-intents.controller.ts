import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Headers,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiHeader } from '@nestjs/swagger';
import { PaymentIntentService } from '../../application/services/payment-intent.service';
import { PaymentIntentCreateDto } from '../dto/payment-intent-create.dto';
import { PaymentIntentConfirmDto } from '../dto/payment-intent-confirm.dto';
import { CaptureAdjustDto } from '../dto/capture-adjust.dto';
import { ProviderWebhookDto } from '../dto/webhook.dto';
import { ProvidersService } from '../../application/services/providers.service';
import { CurrentUser } from '../../../core/decorators/current-user.decorator';
import { JwtPayload } from '../../../core/strategies/jwt.strategy';
import { JwtAuthGuard } from '../../../core/guards/jwt-auth.guard';

@ApiTags('PaymentIntents', 'PaymentConfirmations', 'Settlements', 'WalletWebhooks')
@Controller('api/wlt')
export class WltPaymentIntentsController {
  constructor(
    private readonly paymentIntentService: PaymentIntentService,
    private readonly providersService: ProvidersService,
  ) {}

  @Post('intents')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiHeader({ name: 'Idempotency-Key', required: true, description: 'Idempotency key' })
  @ApiOperation({
    operationId: 'wlt_intents_create',
    summary: 'إنشاء نية دفع جديدة لطلب تابع لخدمة DSH أو خدمة أخرى.',
    description: 'Creates a new wallet payment intent for an upstream order while enforcing idempotency.',
  })
  @ApiResponse({ status: 201, description: 'تم إنشاء نية الدفع.' })
  @HttpCode(HttpStatus.CREATED)
  async createIntent(
    @Body() dto: PaymentIntentCreateDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    const request = {
      orderReference: dto.order_reference,
      amount: dto.amount,
      currency: dto.currency,
      customerId: dto.customer_id,
      providerCode: dto.provider_code,
      metadata: dto.metadata,
    };

    const intent = await this.paymentIntentService.createIntent(request, idempotencyKey, user.sub);

    return {
      id: intent.id,
      status: intent.status,
      amount: Number(intent.amount),
      currency: intent.currency,
      order_reference: intent.order_reference,
      created_at: intent.created_at.toISOString(),
      updated_at: intent.updated_at.toISOString(),
      client_secret: intent.client_secret,
      next_action: intent.next_action,
      metadata: intent.metadata,
    };
  }

  @Get('intents/:intent_id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    operationId: 'wlt_intents_get',
    summary: 'استعلام حالة نية الدفع الحالية.',
    description: 'Retrieves the latest state of an existing wallet payment intent.',
  })
  @ApiResponse({ status: 200, description: 'بيانات نية الدفع الحالية.' })
  async getIntent(@Param('intent_id') intentId: string): Promise<unknown> {
    const intent = await this.paymentIntentService.getIntent(intentId);

    return {
      id: intent.id,
      status: intent.status,
      amount: Number(intent.amount),
      currency: intent.currency,
      order_reference: intent.order_reference,
      created_at: intent.created_at.toISOString(),
      updated_at: intent.updated_at.toISOString(),
      client_secret: intent.client_secret,
      next_action: intent.next_action,
      metadata: intent.metadata,
    };
  }

  @Post('intents/:intent_id/confirm')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiHeader({ name: 'Idempotency-Key', required: true, description: 'Idempotency key' })
  @ApiOperation({
    operationId: 'wlt_intents_confirm',
    summary: 'تأكيد نية الدفع بعد رد مزود الدفع.',
    description: 'Confirms a wallet payment intent using the PSP callback payload.',
  })
  @ApiResponse({ status: 200, description: 'تم تأكيد نية الدفع.' })
  async confirmIntent(
    @Param('intent_id') intentId: string,
    @Body() dto: PaymentIntentConfirmDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    const request = {
      providerPayload: dto.provider_payload,
      reconciliationReference: dto.reconciliation_reference,
    };

    const intent = await this.paymentIntentService.confirmIntent(
      intentId,
      request,
      idempotencyKey,
      user.sub,
    );

    return {
      id: intent.id,
      status: intent.status,
      amount: Number(intent.amount),
      currency: intent.currency,
      order_reference: intent.order_reference,
      created_at: intent.created_at.toISOString(),
      updated_at: intent.updated_at.toISOString(),
      client_secret: intent.client_secret,
      next_action: intent.next_action,
      metadata: intent.metadata,
    };
  }

  @Post('intents/:intent_id/capture-adjust')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiHeader({ name: 'Idempotency-Key', required: true, description: 'Idempotency key' })
  @ApiOperation({
    operationId: 'wlt_capture_adjust',
    summary: 'تعديل قيمة الالتقاط بعد تغييرات في الطلب (مثل الاستبدال أو الإرجاع).',
    description: 'Applies a capture delta to align wallet settlement amounts with downstream order changes.',
  })
  @ApiResponse({ status: 200, description: 'تم تعديل قيمة الالتقاط.' })
  async captureAdjust(
    @Param('intent_id') intentId: string,
    @Body() dto: CaptureAdjustDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<unknown> {
    const request = {
      deltaAmount: dto.delta_amount,
      reasonCode: dto.reason_code,
      notes: dto.notes,
    };

    const intent = await this.paymentIntentService.captureAdjust(
      intentId,
      request,
      idempotencyKey,
      user.sub,
    );

    return {
      id: intent.id,
      status: intent.status,
      amount: Number(intent.amount),
      currency: intent.currency,
      order_reference: intent.order_reference,
      created_at: intent.created_at.toISOString(),
      updated_at: intent.updated_at.toISOString(),
      metadata: intent.metadata,
    };
  }

  @Post('inbound/refunds')
  // No JWT auth for webhooks, HMAC verification is handled in ProvidersService
  @ApiOperation({
    operationId: 'wlt_refunds_inbound',
    summary: 'Webhook لاستلام أحداث الاسترداد أو الـ chargeback من مزود الدفع.',
    description: 'Ingests signed refund or chargeback events emitted by the PSP for wallet reconciliation.',
  })
  @ApiResponse({ status: 204, description: 'تم قبول الحدث.' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async handleRefundsWebhook(@Body() dto: ProviderWebhookDto): Promise<void> {
    // Extract provider code from webhook data or use default
    const providerCode = (dto.data?.provider_code as string) || 'kuraimi_epay';

    await this.providersService.handleWebhook(providerCode, {
      event: dto.event,
      signature: dto.signature,
      issued_at: dto.issued_at,
      data: dto.data,
    });
  }
}
