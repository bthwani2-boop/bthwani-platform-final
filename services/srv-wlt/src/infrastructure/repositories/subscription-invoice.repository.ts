import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { Injectable } from '@nestjs/common';
import { SubscriptionInvoiceEntity, InvoiceStatus } from '../entities/subscription-invoice.entity';

@Injectable()
export class SubscriptionInvoiceRepository extends EntityRepository<SubscriptionInvoiceEntity> {
  constructor(em: EntityManager) {
    super(em, SubscriptionInvoiceEntity);
  }

  async findByPartnerId(
    partnerId: string,
    limit: number = 50,
    cursor?: string,
  ): Promise<{ items: SubscriptionInvoiceEntity[]; next_cursor?: string }> {
    const query: any = { partner_id: partnerId };

    if (cursor) {
      query.id = { $gt: cursor };
    }

    const items = await this.find(query, {
      limit: limit + 1,
      orderBy: { created_at: 'DESC' },
    });

    const hasMore = items.length > limit;
    if (hasMore) {
      items.pop();
    }

    const lastItem = items.length > 0 ? items[items.length - 1] : undefined;
    return {
      items,
      next_cursor: hasMore && lastItem ? lastItem.id : undefined,
    };
  }

  async findBySubscriptionId(
    subscriptionId: string,
    limit: number = 50,
  ): Promise<SubscriptionInvoiceEntity[]> {
    return this.find(
      { subscription_id: subscriptionId },
      { limit, orderBy: { created_at: 'DESC' } },
    );
  }

  async findPendingInvoices(partnerId: string): Promise<SubscriptionInvoiceEntity[]> {
    return this.find({
      partner_id: partnerId,
      status: { $in: [InvoiceStatus.PENDING, InvoiceStatus.OVERDUE] },
    });
  }

  async findByInvoiceNumber(invoiceNumber: string): Promise<SubscriptionInvoiceEntity | null> {
    return this.findOne({ invoice_number: invoiceNumber });
  }

  async generateInvoiceNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    const prefix = `INV-${year}${month}-`;

    // Find the last invoice with this prefix
    const lastInvoice = await this.findOne(
      { invoice_number: { $like: `${prefix}%` } },
      { orderBy: { invoice_number: 'DESC' } },
    );

    let sequence = 1;
    if (lastInvoice && lastInvoice.invoice_number) {
      // Format: INV-YYYYMM-XXXXXX
      const parts = lastInvoice.invoice_number.split('-');
      if (parts.length === 3 && parts[2]) {
        const lastSequence = parseInt(parts[2], 10);
        if (!isNaN(lastSequence)) {
          sequence = lastSequence + 1;
        }
      }
    }

    return `${prefix}${String(sequence).padStart(6, '0')}`;
  }
}
