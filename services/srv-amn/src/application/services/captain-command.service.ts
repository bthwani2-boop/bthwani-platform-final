import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { LoggerService } from '@core/services/logger.service';
import { TripRepository } from '../../infrastructure/repositories/trip.repository';
import { OfferRepository } from '../../infrastructure/repositories/offer.repository';
import {
  UpdateTripStatusDto,
  TripStatus,
} from '../../interfaces/dto/captain/update-trip-status.dto';
import { CaptainRespondOfferDto } from '../../interfaces/dto/captain/respond-offer.dto';
import {
  TripEntity,
  TripStatus as TripStatusEnum,
} from '../../infrastructure/entities/trip.entity';
import { AmnOfferEntity, OfferStatus } from '../../infrastructure/entities/offer.entity';

@Injectable()
export class CaptainCommandService {
  constructor(
    private readonly tripRepository: TripRepository,
    private readonly offerRepository: OfferRepository,
    private readonly logger: LoggerService,
  ) {}

  async acceptOffer(
    captainId: string,
    offerId: string,
    respondDto: CaptainRespondOfferDto,
  ): Promise<TripEntity> {
    // Check idempotency
    const existing = await this.offerRepository.findByIdempotencyKey(respondDto.idempotency_key);
    if (existing && existing.status === OfferStatus.ACCEPTED) {
      const trip = await this.tripRepository.findOne(existing.trip_id);
      if (trip) {
        return trip;
      }
    }

    // Get offer
    const offer = await this.offerRepository.findOne(offerId);
    if (!offer) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/offer_not_found',
        title: 'Offer Not Found',
        status: 404,
        code: 'AMN-404-OFFER-NOT-FOUND',
        detail: `Offer ${offerId} not found`,
      });
    }

    // Verify captain owns the offer and it's pending
    if (offer.captain_id !== captainId) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/amn/offer_not_owned',
        title: 'Offer Not Owned',
        status: 400,
        code: 'AMN-400-OFFER-NOT-OWNED',
        detail: 'Offer does not belong to this captain',
      });
    }

    if (offer.status !== OfferStatus.PENDING) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/amn/offer_already_processed',
        title: 'Offer Already Processed',
        status: 400,
        code: 'AMN-400-OFFER-ALREADY-PROCESSED',
        detail: 'Offer has already been accepted or rejected',
      });
    }

    if (respondDto.response === 'accept') {
      // Get trip
      const trip = await this.tripRepository.findOne(offer.trip_id);
      if (!trip) {
        throw new NotFoundException({
          type: 'https://errors.bthwani.com/amn/trip_not_found',
          title: 'Trip Not Found',
          status: 404,
          code: 'AMN-404-TRIP-NOT-FOUND',
          detail: `Trip ${offer.trip_id} not found`,
        });
      }

      // Check trip status
      if (trip.status !== TripStatusEnum.PENDING) {
        throw new BadRequestException({
          type: 'https://errors.bthwani.com/amn/trip_not_available',
          title: 'Trip Not Available',
          status: 400,
          code: 'AMN-400-TRIP-NOT-AVAILABLE',
          detail: 'Trip is no longer available for assignment',
        });
      }

      // Update offer
      offer.status = OfferStatus.ACCEPTED;
      offer.idempotency_key = respondDto.idempotency_key;
      await this.offerRepository.update(offer);

      // Update trip (use ACCEPTED instead of ASSIGNED to match unified enum)
      trip.captain_id = captainId;
      trip.status = TripStatusEnum.ACCEPTED;

      // If offer has negotiated fare, update trip fare
      if (offer.negotiated_fare_yer) {
        trip.fare_yer = offer.negotiated_fare_yer;
      }

      await this.tripRepository.update(trip);

      // Reject other offers for this trip
      const otherOffers = await this.offerRepository.findByTrip(trip.id);
      for (const otherOffer of otherOffers) {
        if (otherOffer.id !== offer.id && otherOffer.status === OfferStatus.PENDING) {
          otherOffer.status = OfferStatus.REJECTED;
          await this.offerRepository.update(otherOffer);
        }
      }

      this.logger.log('Offer accepted', {
        offerId,
        captainId,
        tripId: trip.id,
      });

      return trip;
    } else {
      // Reject offer
      offer.status = OfferStatus.REJECTED;
      offer.idempotency_key = respondDto.idempotency_key;
      await this.offerRepository.update(offer);

      this.logger.log('Offer rejected', {
        offerId,
        captainId,
      });

      const trip = await this.tripRepository.findOne(offer.trip_id);
      if (!trip) {
        throw new NotFoundException({
          type: 'https://errors.bthwani.com/amn/trip_not_found',
          title: 'Trip Not Found',
          status: 404,
          code: 'AMN-404-TRIP-NOT-FOUND',
        });
      }
      return trip;
    }
  }

  async updateTripStatus(
    captainId: string,
    tripId: string,
    updateDto: UpdateTripStatusDto,
  ): Promise<TripEntity> {
    // Check idempotency
    const existing = await this.tripRepository.findByIdempotencyKey(updateDto.idempotency_key);
    if (existing && existing.status === updateDto.status) {
      return existing;
    }

    // Get trip
    const trip = await this.tripRepository.findOne(tripId);
    if (!trip) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/trip_not_found',
        title: 'Trip Not Found',
        status: 404,
        code: 'AMN-404-TRIP-NOT-FOUND',
        detail: `Trip ${tripId} not found`,
      });
    }

    // Verify captain owns the trip
    if (trip.captain_id !== captainId) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/amn/trip_not_owned',
        title: 'Trip Not Owned',
        status: 400,
        code: 'AMN-400-TRIP-NOT-OWNED',
        detail: 'Trip does not belong to this captain',
      });
    }

    // Validate status transition
    this.validateStatusTransition(trip.status, updateDto.status as TripStatusEnum);

    // Update trip
    trip.status = updateDto.status as TripStatusEnum;
    trip.idempotency_key = updateDto.idempotency_key;
    await this.tripRepository.update(trip);

    this.logger.log('Trip status updated', {
      tripId,
      captainId,
      oldStatus: trip.status,
      newStatus: updateDto.status,
    });

    return trip;
  }

  private validateStatusTransition(currentStatus: TripStatusEnum, newStatus: TripStatus): void {
    const validTransitions: Record<TripStatusEnum, TripStatus[]> = {
      [TripStatusEnum.PENDING]: [TripStatus.SEARCHING, TripStatus.ACCEPTED, TripStatus.CANCELLED],
      [TripStatusEnum.SEARCHING]: [TripStatus.ACCEPTED, TripStatus.CANCELLED],
      [TripStatusEnum.ACCEPTED]: [TripStatus.ARRIVED, TripStatus.CANCELLED, TripStatus.SOS],
      [TripStatusEnum.ARRIVED]: [TripStatus.ONBOARD, TripStatus.CANCELLED, TripStatus.SOS],
      [TripStatusEnum.ONBOARD]: [TripStatus.IN_TRIP, TripStatus.CANCELLED, TripStatus.SOS],
      [TripStatusEnum.IN_TRIP]: [TripStatus.COMPLETED, TripStatus.SOS, TripStatus.DISPUTED],
      [TripStatusEnum.COMPLETED]: [],
      [TripStatusEnum.CANCELLED]: [],
      [TripStatusEnum.DISPUTED]: [TripStatus.COMPLETED, TripStatus.CANCELLED],
      [TripStatusEnum.SOS]: [TripStatus.COMPLETED, TripStatus.CANCELLED],
    };

    const allowed = validTransitions[currentStatus] || [];
    if (!allowed.includes(newStatus)) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/amn/invalid_status_transition',
        title: 'Invalid Status Transition',
        status: 400,
        code: 'AMN-400-INVALID-STATUS-TRANSITION',
        detail: `Cannot transition from ${currentStatus} to ${newStatus}`,
      });
    }
  }
}
