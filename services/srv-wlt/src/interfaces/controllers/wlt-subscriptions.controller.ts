import {
  Controller,
  Get,
  Post,
  Body,
  Headers,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiHeader,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { SubscriptionService } from '../../application/services/subscription.service';
import { CurrentUser } from '../../../core/decorators/current-user.decorator';
import { JwtPayload } from '../../../core/strategies/jwt.strategy';
import { JwtAuthGuard } from '../../../core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '../../../core/guards/idempotency.guard';
import { Roles } from '../../../core/guards/rbac.guard';

@ApiTags('Subscriptions')
@Controller('subscriptions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Roles('partner')
export class WltSubscriptionsController {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  @Get('status')
  @ApiOperation({
    operationId: 'wlt_subscriptions_status',
    summary: 'حالة الاشتراك الحالية للشريك.',
    description: 'Gets current subscription status for partner.',
  })
  async getStatus(@CurrentUser() user: JwtPayload): Promise<unknown> {
    const status = await this.subscriptionService.getStatus(user.sub);
    return {
      plan_code: status.plan_code,
      plan_name: status.plan_name,
      status: status.status,
      start_date: status.start_date.toISOString().split('T')[0],
      end_date: status.end_date?.toISOString().split('T')[0] || null,
      commission_effect: status.commission_effect,
    };
  }

  @Get('plans')
  @ApiOperation({
    operationId: 'wlt_subscriptions_plans',
    summary: 'قائمة خطط الاشتراك المتاحة.',
    description: 'Gets available subscription plans (Free, Pro, Pro+).',
  })
  async getPlans(): Promise<unknown> {
    const plans = await this.subscriptionService.getPlans();
    return {
      plans: plans.map((plan) => ({
        code: plan.code,
        name: plan.name,
        name_ar: plan.name_ar,
        price: plan.price,
        billing_cycle: plan.billing_cycle,
        benefits: plan.benefits,
        commission_discount_pct: plan.commission_discount_pct,
        base_commission_pct: plan.base_commission_pct,
        default_commission_pct_without_plan: plan.default_commission_pct_without_plan,
        listing_rank_boost: plan.listing_rank_boost,
        featured_badge: plan.featured_badge,
        access_to_shared_coupons: plan.access_to_shared_coupons,
        access_to_marketing_tools: plan.access_to_marketing_tools,
      })),
    };
  }

  @Post('checkout')
  @UseGuards(IdempotencyGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiOperation({
    operationId: 'wlt_subscriptions_checkout',
    summary: 'إتمام شراء اشتراك.',
    description: 'Checks out subscription with payment via wallet balance or settlement deduction.',
  })
  @HttpCode(HttpStatus.OK)
  async checkout(
    @CurrentUser() user: JwtPayload,
    @Headers('idempotency-key') idempotencyKey: string,
    @Body()
    body: {
      plan_code: string;
      billing_cycle: 'monthly' | 'quarterly' | 'yearly';
      payment_method?: 'settlement_deduction' | 'wallet_balance';
    },
  ): Promise<unknown> {
    const status = await this.subscriptionService.checkout(
      user.sub,
      {
        plan_code: body.plan_code,
        billing_cycle: body.billing_cycle,
        payment_method:
          body.payment_method !== undefined ? body.payment_method : 'settlement_deduction',
      },
      idempotencyKey,
    );

    return {
      plan_code: status.plan_code,
      plan_name: status.plan_name,
      status: status.status,
      start_date: status.start_date.toISOString().split('T')[0],
      end_date: status.end_date?.toISOString().split('T')[0] || null,
      commission_effect: status.commission_effect,
    };
  }

  // NOTE: The following endpoints are NOT in the OpenAPI spec (oas/services/wlt/openapi.yaml)
  // They are commented out to maintain 100% parity with OpenAPI.
  // Uncomment and add to OpenAPI spec if needed in the future.

  // @Get('invoices')
  // @ApiOperation({ summary: 'List partner subscription invoices' })
  // @ApiQuery({
  //   name: 'limit',
  //   required: false,
  //   type: Number,
  //   description: 'Number of items to return',
  // })
  // @ApiQuery({ name: 'cursor', required: false, type: String, description: 'Cursor for pagination' })
  // async getInvoices(
  //   @CurrentUser() user: JwtPayload,
  //   @Query('limit') limit?: string,
  //   @Query('cursor') cursor?: string,
  // ): Promise<unknown> {
  //   const result = await this.subscriptionService.getInvoices(
  //     user.sub,
  //     limit ? parseInt(limit, 10) : 50,
  //     cursor,
  //   );

  //   return {
  //     items: result.items.map((invoice) => ({
  //       id: invoice.id,
  //       invoice_number: invoice.invoice_number,
  //       subscription_id: invoice.subscription_id,
  //       period_start: invoice.period_start.toISOString().split('T')[0],
  //       period_end: invoice.period_end.toISOString().split('T')[0],
  //       amount: String(invoice.amount),
  //       currency: invoice.currency,
  //       paid_amount: String(invoice.paid_amount),
  //       status: invoice.status,
  //       payment_method: invoice.payment_method,
  //       due_date: invoice.due_date?.toISOString().split('T')[0] || null,
  //       paid_at: invoice.paid_at?.toISOString() || null,
  //       description: invoice.description,
  //       line_items: invoice.line_items,
  //       created_at: invoice.created_at.toISOString(),
  //     })),
  //     next_cursor: result.next_cursor || null,
  //   };
  // }

  // @Get('invoices/:invoice_id')
  // @ApiOperation({ summary: 'Get subscription invoice details' })
  // @ApiParam({ name: 'invoice_id', type: String, description: 'Invoice ID' })
  // async getInvoice(
  //   @CurrentUser() user: JwtPayload,
  //   @Param('invoice_id') invoiceId: string,
  // ): Promise<unknown> {
  //   const invoice = await this.subscriptionService.getInvoice(invoiceId);

  //   // Verify invoice belongs to partner
  //   if (invoice.partner_id !== user.sub) {
  //     throw new Error('Invoice not found');
  //   }

  //   return {
  //     id: invoice.id,
  //     invoice_number: invoice.invoice_number,
  //     subscription_id: invoice.subscription_id,
  //     partner_id: invoice.partner_id,
  //     period_start: invoice.period_start.toISOString().split('T')[0],
  //     period_end: invoice.period_end.toISOString().split('T')[0],
  //     amount: String(invoice.amount),
  //     currency: invoice.currency,
  //     paid_amount: String(invoice.paid_amount),
  //     status: invoice.status,
  //     payment_method: invoice.payment_method,
  //     due_date: invoice.due_date?.toISOString().split('T')[0] || null,
  //     paid_at: invoice.paid_at?.toISOString() || null,
  //     payment_reference: invoice.payment_reference || null,
  //     bank_reference: invoice.bank_reference || null,
  //     ledger_transaction_id: invoice.ledger_transaction_id || null,
  //     description: invoice.description,
  //     line_items: invoice.line_items,
  //     metadata: invoice.metadata,
  //     created_at: invoice.created_at.toISOString(),
  //     updated_at: invoice.updated_at.toISOString(),
  //   };
  // }

  // @Post('cancel')
  // @UseGuards(IdempotencyGuard)
  // @ApiHeader({ name: 'Idempotency-Key', required: true })
  // @ApiOperation({ summary: 'Cancel subscription' })
  // @HttpCode(HttpStatus.OK)
  // async cancelSubscription(
  //   @CurrentUser() user: JwtPayload,
  //   @Headers('idempotency-key') idempotencyKey: string,
  //   @Body()
  //   body: {
  //     reason?: string;
  //     cancel_at_period_end?: boolean;
  //   },
  // ): Promise<unknown> {
  //   const subscription = await this.subscriptionService.cancelSubscription(
  //     user.sub,
  //     body.reason,
  //     body.cancel_at_period_end !== undefined ? body.cancel_at_period_end : true,
  //   );

  //   return {
  //     id: subscription.id,
  //     plan_code: subscription.plan_code,
  //     plan_name: subscription.plan_name,
  //     status: subscription.status,
  //     cancelled_at: subscription.cancelled_at?.toISOString() || null,
  //     cancellation_reason: subscription.cancellation_reason || null,
  //     end_date: subscription.end_date?.toISOString().split('T')[0] || null,
  //   };
  // }
}
