import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { BookingAmendmentRepository } from '../../infrastructure/repositories/booking-amendment.repository';
import { BookingRepository } from '../../infrastructure/repositories/booking.repository';
import { OfferRepository } from '../../infrastructure/repositories/offer.repository';
import {
  BookingAmendmentEntity,
  AmendmentType,
  AmendmentStatus,
} from '../../infrastructure/entities/booking-amendment.entity';
import { BookingEntity, BookingStatus } from '../../infrastructure/entities/booking.entity';
import { CreateAmendmentDto } from '../../interfaces/dto/amendments/create-amendment.dto';
import { ArbNotificationAdapter } from '../../infrastructure/adapters/notification.adapter';
import { ArbAuditLogger } from './audit-logger.service';
import { EscrowEngineService } from './escrow-engine.service';
import { LoggerService } from '@core/services/logger.service';
import { Request } from 'express';

@Injectable()
export class BookingAmendmentService {
  constructor(
    private readonly amendmentRepository: BookingAmendmentRepository,
    private readonly bookingRepository: BookingRepository,
    private readonly offerRepository: OfferRepository,
    private readonly notificationAdapter: ArbNotificationAdapter,
    private readonly auditLogger: ArbAuditLogger,
    private readonly escrowEngine: EscrowEngineService,
    private readonly logger: LoggerService,
  ) {}

  async createAmendment(
    bookingId: string,
    userId: string,
    createDto: CreateAmendmentDto,
    idempotencyKey: string,
    req?: Request,
  ): Promise<BookingAmendmentEntity> {
    // Check idempotency
    const existing = await this.amendmentRepository.findByIdempotencyKey(idempotencyKey);
    if (existing) {
      return existing;
    }

    // Get booking
    const booking = await this.bookingRepository.findOne(bookingId);
    if (!booking) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/arb/booking_not_found',
        title: 'Booking Not Found',
        status: 404,
        code: 'ARB-404-BOOKING-NOT-FOUND',
        detail: `Booking ${bookingId} not found`,
      });
    }

    // Verify user is participant
    const isCustomer = booking.customer_id === userId;
    const isPartner = booking.partner_id === userId;
    if (!isCustomer && !isPartner) {
      throw new ForbiddenException({
        type: 'https://errors.bthwani.com/arb/unauthorized',
        title: 'Unauthorized',
        status: 403,
        code: 'ARB-403-UNAUTHORIZED',
        detail: 'You are not authorized to create amendments for this booking',
      });
    }

    // Check booking status allows amendments
    if (
      booking.status === BookingStatus.CANCELLED ||
      booking.status === BookingStatus.COMPLETED ||
      booking.status === BookingStatus.RESOLVED
    ) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/arb/booking_not_amendable',
        title: 'Booking Not Amendable',
        status: 400,
        code: 'ARB-400-BOOKING-NOT-AMENDABLE',
        detail: 'Booking status does not allow amendments',
      });
    }

    // Check for existing pending amendments
    const pendingAmendments = await this.amendmentRepository.findPendingByBooking(bookingId);
    if (pendingAmendments.length > 0) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/arb/pending_amendment_exists',
        title: 'Pending Amendment Exists',
        status: 400,
        code: 'ARB-400-PENDING-AMENDMENT-EXISTS',
        detail: 'There is already a pending amendment for this booking',
      });
    }

    // Validate amendment data
    if (createDto.type === AmendmentType.PRICE_QUOTE && !createDto.price_change) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/arb/invalid_amendment',
        title: 'Invalid Amendment',
        status: 400,
        code: 'ARB-400-INVALID-AMENDMENT',
        detail: 'Price change amendment requires price_change data',
      });
    }

    if (createDto.type === AmendmentType.SCHEDULE_CHANGE && !createDto.schedule_change) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/arb/invalid_amendment',
        title: 'Invalid Amendment',
        status: 400,
        code: 'ARB-400-INVALID-AMENDMENT',
        detail: 'Schedule change amendment requires schedule_change data',
      });
    }

    // Get offer for validation
    const offer = await this.offerRepository.findOne(booking.offer_id);
    if (!offer) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/arb/offer_not_found',
        title: 'Offer Not Found',
        status: 404,
        code: 'ARB-404-OFFER-NOT-FOUND',
        detail: `Offer ${booking.offer_id} not found`,
      });
    }

    // Create amendment entity
    const amendment = new BookingAmendmentEntity();
    amendment.booking_id = bookingId;
    amendment.initiator_id = userId;
    amendment.type = createDto.type;
    amendment.status = AmendmentStatus.PENDING;
    amendment.idempotency_key = idempotencyKey;

    if (createDto.type === AmendmentType.PRICE_QUOTE && createDto.price_change) {
      // Get current deposit amount from booking
      amendment.price_change = {
        old_amount: booking.deposit_amount,
        new_amount: {
          amount: createDto.price_change.new_amount.amount,
          currency: createDto.price_change.new_amount.currency || 'YER',
        },
        ...(createDto.price_change.reason && { reason: createDto.price_change.reason }),
      };
    }

    if (createDto.type === AmendmentType.SCHEDULE_CHANGE && createDto.schedule_change) {
      amendment.schedule_change = {
        new_slot: createDto.schedule_change.new_slot,
        ...(booking.slot !== undefined && { old_slot: booking.slot }),
        ...(createDto.schedule_change.reason !== undefined && {
          reason: createDto.schedule_change.reason,
        }),
      };
    }

    if (createDto.notes) {
      amendment.notes = createDto.notes;
    }

    // Set expiration (7 days from now)
    amendment.expired_at = new Date();
    amendment.expired_at.setDate(amendment.expired_at.getDate() + 7);

    const saved = await this.amendmentRepository.create(amendment);

    // Notify counterparty
    const counterpartyId = isCustomer ? booking.partner_id : booking.customer_id;
    await this.notificationAdapter.notifyAmendmentCreated(
      counterpartyId,
      booking.id,
      saved.id,
      saved.type,
    );

    // Audit log
    await this.auditLogger.log({
      entityType: 'amendment',
      entityId: saved.id,
      action: 'create',
      userId,
      newValues: {
        booking_id: bookingId,
        type: saved.type,
        status: saved.status,
      },
      ...(req && { request: req }),
    });

    return saved;
  }

  async acceptAmendment(
    amendmentId: string,
    userId: string,
    idempotencyKey: string,
    req?: Request,
  ): Promise<BookingAmendmentEntity> {
    // Check idempotency
    const existing = await this.amendmentRepository.findByIdempotencyKey(idempotencyKey);
    if (existing && existing.status !== AmendmentStatus.PENDING) {
      return existing;
    }

    // Get amendment
    const amendment = await this.amendmentRepository.findOne(amendmentId);
    if (!amendment) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/arb/amendment_not_found',
        title: 'Amendment Not Found',
        status: 404,
        code: 'ARB-404-AMENDMENT-NOT-FOUND',
        detail: `Amendment ${amendmentId} not found`,
      });
    }

    // Check status
    if (amendment.status !== AmendmentStatus.PENDING) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/arb/amendment_not_pending',
        title: 'Amendment Not Pending',
        status: 400,
        code: 'ARB-400-AMENDMENT-NOT-PENDING',
        detail: 'Amendment is not in pending status',
      });
    }

    // Check expiration
    if (amendment.expired_at && amendment.expired_at < new Date()) {
      amendment.status = AmendmentStatus.EXPIRED;
      await this.amendmentRepository.update(amendment);
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/arb/amendment_expired',
        title: 'Amendment Expired',
        status: 400,
        code: 'ARB-400-AMENDMENT-EXPIRED',
        detail: 'Amendment has expired',
      });
    }

    // Get booking
    const booking = await this.bookingRepository.findOne(amendment.booking_id);
    if (!booking) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/arb/booking_not_found',
        title: 'Booking Not Found',
        status: 404,
        code: 'ARB-404-BOOKING-NOT-FOUND',
        detail: `Booking ${amendment.booking_id} not found`,
      });
    }

    // Verify user is counterparty (not the initiator)
    const isCustomer = booking.customer_id === userId;
    const isPartner = booking.partner_id === userId;
    const isInitiator = amendment.initiator_id === userId;

    if (!isCustomer && !isPartner) {
      throw new ForbiddenException({
        type: 'https://errors.bthwani.com/arb/unauthorized',
        title: 'Unauthorized',
        status: 403,
        code: 'ARB-403-UNAUTHORIZED',
        detail: 'You are not authorized to accept this amendment',
      });
    }

    if (isInitiator) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/arb/cannot_accept_own_amendment',
        title: 'Cannot Accept Own Amendment',
        status: 400,
        code: 'ARB-400-CANNOT-ACCEPT-OWN',
        detail: 'You cannot accept your own amendment',
      });
    }

    // Apply amendment
    if (amendment.type === AmendmentType.PRICE_QUOTE && amendment.price_change) {
      // Update booking deposit amount
      const oldAmount = parseInt(booking.deposit_amount.amount, 10);
      const newAmount = parseInt(amendment.price_change.new_amount.amount, 10);
      const difference = newAmount - oldAmount;

      if (difference > 0) {
        // Additional deposit required - create additional hold
        // Note: This would require additional escrow hold logic
        // For now, we'll update the booking amount
        booking.deposit_amount = amendment.price_change.new_amount;
        booking.final_amount = amendment.price_change.new_amount;
      } else if (difference < 0) {
        // Refund difference
        const refundAmount = Math.abs(difference);
        await this.escrowEngine.refundEscrow(booking, 'price_amendment', refundAmount);
        booking.deposit_amount = amendment.price_change.new_amount;
        booking.final_amount = amendment.price_change.new_amount;
      } else {
        // No change needed
        booking.deposit_amount = amendment.price_change.new_amount;
        booking.final_amount = amendment.price_change.new_amount;
      }
    }

    if (amendment.type === AmendmentType.SCHEDULE_CHANGE && amendment.schedule_change) {
      // Update booking slot
      booking.slot = amendment.schedule_change.new_slot;
    }

    // Update amendment status
    amendment.status = AmendmentStatus.ACCEPTED;
    amendment.accepted_by = userId;
    amendment.accepted_at = new Date();

    await this.amendmentRepository.update(amendment);
    await this.bookingRepository.update(booking);

    // Notify initiator
    await this.notificationAdapter.notifyAmendmentAccepted(
      amendment.initiator_id,
      booking.id,
      amendment.id,
    );

    // Audit log
    await this.auditLogger.log({
      entityType: 'amendment',
      entityId: amendment.id,
      action: 'accept',
      userId,
      oldValues: {
        status: AmendmentStatus.PENDING,
      },
      newValues: {
        status: AmendmentStatus.ACCEPTED,
        accepted_by: userId,
      },
      ...(req && { request: req }),
    });

    return amendment;
  }

  async rejectAmendment(
    amendmentId: string,
    userId: string,
    idempotencyKey: string,
    req?: Request,
  ): Promise<BookingAmendmentEntity> {
    // Check idempotency
    const existing = await this.amendmentRepository.findByIdempotencyKey(idempotencyKey);
    if (existing && existing.status !== AmendmentStatus.PENDING) {
      return existing;
    }

    // Get amendment
    const amendment = await this.amendmentRepository.findOne(amendmentId);
    if (!amendment) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/arb/amendment_not_found',
        title: 'Amendment Not Found',
        status: 404,
        code: 'ARB-404-AMENDMENT-NOT-FOUND',
        detail: `Amendment ${amendmentId} not found`,
      });
    }

    // Check status
    if (amendment.status !== AmendmentStatus.PENDING) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/arb/amendment_not_pending',
        title: 'Amendment Not Pending',
        status: 400,
        code: 'ARB-400-AMENDMENT-NOT-PENDING',
        detail: 'Amendment is not in pending status',
      });
    }

    // Get booking
    const booking = await this.bookingRepository.findOne(amendment.booking_id);
    if (!booking) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/arb/booking_not_found',
        title: 'Booking Not Found',
        status: 404,
        code: 'ARB-404-BOOKING-NOT-FOUND',
        detail: `Booking ${amendment.booking_id} not found`,
      });
    }

    // Verify user is counterparty (not the initiator)
    const isCustomer = booking.customer_id === userId;
    const isPartner = booking.partner_id === userId;
    const isInitiator = amendment.initiator_id === userId;

    if (!isCustomer && !isPartner) {
      throw new ForbiddenException({
        type: 'https://errors.bthwani.com/arb/unauthorized',
        title: 'Unauthorized',
        status: 403,
        code: 'ARB-403-UNAUTHORIZED',
        detail: 'You are not authorized to reject this amendment',
      });
    }

    if (isInitiator) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/arb/cannot_reject_own_amendment',
        title: 'Cannot Reject Own Amendment',
        status: 400,
        code: 'ARB-400-CANNOT-REJECT-OWN',
        detail: 'You cannot reject your own amendment',
      });
    }

    // Update amendment status
    amendment.status = AmendmentStatus.REJECTED;
    amendment.rejected_by = userId;
    amendment.rejected_at = new Date();

    await this.amendmentRepository.update(amendment);

    // Notify initiator
    await this.notificationAdapter.notifyAmendmentRejected(
      amendment.initiator_id,
      booking.id,
      amendment.id,
    );

    // Audit log
    await this.auditLogger.log({
      entityType: 'amendment',
      entityId: amendment.id,
      action: 'reject',
      userId,
      oldValues: {
        status: AmendmentStatus.PENDING,
      },
      newValues: {
        status: AmendmentStatus.REJECTED,
        rejected_by: userId,
      },
      ...(req && { request: req }),
    });

    return amendment;
  }

  async getAmendments(
    bookingId: string,
    userId: string,
    options?: {
      status?: AmendmentStatus;
      cursor?: string;
      limit?: number;
    },
  ): Promise<BookingAmendmentEntity[]> {
    // Get booking to verify access
    const booking = await this.bookingRepository.findOne(bookingId);
    if (!booking) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/arb/booking_not_found',
        title: 'Booking Not Found',
        status: 404,
        code: 'ARB-404-BOOKING-NOT-FOUND',
        detail: `Booking ${bookingId} not found`,
      });
    }

    // Verify user is participant
    const isCustomer = booking.customer_id === userId;
    const isPartner = booking.partner_id === userId;
    if (!isCustomer && !isPartner) {
      throw new ForbiddenException({
        type: 'https://errors.bthwani.com/arb/unauthorized',
        title: 'Unauthorized',
        status: 403,
        code: 'ARB-403-UNAUTHORIZED',
        detail: 'You are not authorized to view amendments for this booking',
      });
    }

    return this.amendmentRepository.findByBooking(bookingId, options);
  }
}
