import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { LoggerService } from '@core/services/logger.service';
import { TripRepository } from '../../infrastructure/repositories/trip.repository';
import { OfferRepository } from '../../infrastructure/repositories/offer.repository';
import { NegotiationSessionRepository } from '../../infrastructure/repositories/negotiation-session.repository';
import { TripEntity, TripStatus } from '../../infrastructure/entities/trip.entity';
import { AmnOfferEntity, OfferStatus } from '../../infrastructure/entities/offer.entity';
import {
  NegotiationSessionEntity,
  NegotiationStatus,
} from '../../infrastructure/entities/negotiation-session.entity';
import { RuntimeVariablesService } from '@shared/services/runtime-variables.service';

export interface NegotiationProposal {
  fare_yer: number;
  percentage: number;
  round: number;
  expires_at: Date;
}

export interface NegotiationResponse {
  session_id: string;
  status: NegotiationStatus;
  current_round: number;
  max_rounds: number;
  proposed_fare_yer?: number;
  final_fare_yer?: number;
  expires_at?: Date;
}

/**
 * Negotiation Service
 *
 * Implements fare negotiation FSM according to SSOT:
 * - 2 rounds max (VAR_AMN_NEGOTIATION_MAX_ROUNDS)
 * - 90 seconds timeout per round (VAR_AMN_NEGOTIATION_ROUND_TIMEOUT_SECONDS)
 * - 80-120% range (VAR_AMN_NEGOTIATION_MIN_PCT - VAR_AMN_NEGOTIATION_MAX_PCT)
 *
 * Guard: G-AMN-NEGOTIATION
 */
@Injectable()
export class NegotiationService {
  constructor(
    private readonly tripRepository: TripRepository,
    private readonly offerRepository: OfferRepository,
    private readonly negotiationRepository: NegotiationSessionRepository,
    private readonly runtimeVars: RuntimeVariablesService,
    private readonly logger: LoggerService,
  ) {}

  /**
   * Start negotiation session (passenger proposes fare)
   */
  async startNegotiation(
    tripId: string,
    offerId: string,
    proposedFareYer: number,
    idempotencyKey: string,
    context?: { cityCode?: string; regionCode?: string },
  ): Promise<NegotiationResponse> {
    // Check idempotency
    const existing = await this.negotiationRepository.findByIdempotencyKey(idempotencyKey);
    if (existing) {
      return this.mapToResponse(existing);
    }

    // Get trip and offer
    const trip = await this.tripRepository.findOne(tripId);
    if (!trip) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/trip_not_found',
        title: 'Trip Not Found',
        status: 404,
        code: 'AMN-404-TRIP-NOT-FOUND',
      });
    }

    const offer = await this.offerRepository.findOne(offerId);
    if (!offer || offer.trip_id !== tripId) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/offer_not_found',
        title: 'Offer Not Found',
        status: 404,
        code: 'AMN-404-OFFER-NOT-FOUND',
      });
    }

    // Validate trip status (negotiation only allowed before trip starts)
    if (trip.status !== TripStatus.ACCEPTED && trip.status !== TripStatus.PENDING) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/amn/negotiation_not_allowed',
        title: 'Negotiation Not Allowed',
        status: 400,
        code: 'AMN-400-NEGOTIATION-NOT-ALLOWED',
        detail: 'التفاوض مسموح فقط قبل بدء الرحلة',
      });
    }

    // Get negotiation config
    const config = await this.getNegotiationConfig(context);

    // Validate proposed fare is within range (80-120%)
    const baseFare = trip.fare_yer;
    if (!baseFare) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/amn/trip_fare_not_set',
        title: 'Trip Fare Not Set',
        status: 400,
        code: 'AMN-400-TRIP-FARE-NOT-SET',
        detail: 'Trip fare must be set before negotiation',
      });
    }
    const minFare = Math.round((baseFare * config.minPct) / 100);
    const maxFare = Math.round((baseFare * config.maxPct) / 100);

    if (proposedFareYer < minFare || proposedFareYer > maxFare) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/amn/negotiation_range_exceeded',
        title: 'Negotiation Range Exceeded',
        status: 400,
        code: 'AMN-400-NEGOTIATION-RANGE-EXCEEDED',
        detail: `السعر المقترح يجب أن يكون بين ${minFare} و ${maxFare} YER (${config.minPct}-${config.maxPct}% من السعر الأساسي)`,
      });
    }

    // Create negotiation session
    const session = new NegotiationSessionEntity();
    session.trip_id = tripId;
    session.offer_id = offerId;
    // For passenger offers, captain_id may be null until captain responds
    // For captain offers, captain_id should be set
    session.captain_id = offer.captain_id || trip.captain_id || undefined;
    session.passenger_id = trip.passenger_id;
    session.base_fare_yer = baseFare;
    session.current_round = 1;
    session.max_rounds = config.maxRounds;
    session.round_timeout_seconds = config.roundTimeoutSeconds;
    session.min_percentage = config.minPct;
    session.max_percentage = config.maxPct;
    session.status = NegotiationStatus.PENDING;
    session.idempotency_key = idempotencyKey;

    // Calculate round expiry
    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + config.roundTimeoutSeconds);
    session.current_round_expires_at = expiresAt;

    // Add first round
    session.rounds = [
      {
        round: 1,
        proposed_fare_yer: proposedFareYer,
        proposed_percentage: Math.round((proposedFareYer / baseFare) * 100),
        proposed_at: new Date(),
      },
    ];

    const saved = await this.negotiationRepository.create(session);

    this.logger.log('Negotiation session started', {
      sessionId: saved.id,
      tripId,
      offerId,
      proposedFare: proposedFareYer,
      baseFare,
      round: 1,
    });

    return this.mapToResponse(saved);
  }

  /**
   * Respond to negotiation (captain accepts/rejects)
   */
  async respondToNegotiation(
    sessionId: string,
    captainId: string,
    response: 'accepted' | 'rejected',
  ): Promise<NegotiationResponse> {
    const session = await this.negotiationRepository.findOne(sessionId);
    if (!session) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/negotiation_not_found',
        title: 'Negotiation Session Not Found',
        status: 404,
        code: 'AMN-404-NEGOTIATION-NOT-FOUND',
      });
    }

    // Verify captain (if captain_id is set)
    if (session.captain_id && session.captain_id !== captainId) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/amn/unauthorized',
        title: 'Unauthorized',
        status: 403,
        code: 'AMN-403-UNAUTHORIZED',
        detail: 'غير مصرح لك بالرد على هذا التفاوض',
      });
    }

    // Check if session is still active
    if (session.status !== NegotiationStatus.PENDING) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/amn/negotiation_not_active',
        title: 'Negotiation Not Active',
        status: 400,
        code: 'AMN-400-NEGOTIATION-NOT-ACTIVE',
        detail: 'جلسة التفاوض غير نشطة',
      });
    }

    // Check if round expired
    if (session.current_round_expires_at && session.current_round_expires_at < new Date()) {
      session.status = NegotiationStatus.EXPIRED;
      await this.negotiationRepository.update(session);
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/amn/negotiation_expired',
        title: 'Negotiation Expired',
        status: 400,
        code: 'AMN-400-NEGOTIATION-EXPIRED',
        detail: 'انتهت مدة التفاوض',
      });
    }

    // Update current round
    const currentRound = session.rounds?.[session.rounds.length - 1];
    if (currentRound) {
      currentRound.responded_at = new Date();
      currentRound.response = response;
    }

    if (response === 'accepted') {
      // Negotiation completed successfully
      session.status = NegotiationStatus.ACCEPTED;
      session.final_fare_yer = currentRound?.proposed_fare_yer || session.base_fare_yer;
      delete session.current_round_expires_at;

      // Update offer with negotiated fare
      const offer = await this.offerRepository.findOne(session.offer_id);
      if (offer) {
        offer.negotiated_fare_yer = session.final_fare_yer;
        await this.offerRepository.update(offer);
      }

      this.logger.log('Negotiation accepted', {
        sessionId,
        finalFare: session.final_fare_yer,
      });
    } else {
      // Rejected - check if more rounds available
      if (session.current_round >= session.max_rounds) {
        session.status = NegotiationStatus.COMPLETED;
        this.logger.log('Negotiation completed (max rounds reached)', { sessionId });
      } else {
        // Can continue to next round (passenger can propose again)
        session.status = NegotiationStatus.PENDING;
        this.logger.log('Negotiation rejected, can continue', {
          sessionId,
          currentRound: session.current_round,
          maxRounds: session.max_rounds,
        });
      }
    }

    await this.negotiationRepository.update(session);
    return this.mapToResponse(session);
  }

  /**
   * Propose next round (passenger proposes new fare)
   */
  async proposeNextRound(sessionId: string, proposedFareYer: number): Promise<NegotiationResponse> {
    const session = await this.negotiationRepository.findOne(sessionId);
    if (!session) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/negotiation_not_found',
        title: 'Negotiation Session Not Found',
        status: 404,
        code: 'AMN-404-NEGOTIATION-NOT-FOUND',
      });
    }

    // Check if can continue
    if (session.status !== NegotiationStatus.PENDING) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/amn/negotiation_not_active',
        title: 'Negotiation Not Active',
        status: 400,
        code: 'AMN-400-NEGOTIATION-NOT-ACTIVE',
      });
    }

    // Check if max rounds reached
    if (session.current_round >= session.max_rounds) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/amn/negotiation_max_rounds',
        title: 'Max Rounds Reached',
        status: 400,
        code: 'AMN-400-NEGOTIATION-MAX-ROUNDS',
        detail: `تم الوصول إلى الحد الأقصى لعدد جولات التفاوض (${session.max_rounds})`,
      });
    }

    // Validate proposed fare is within range
    const minFare = Math.round((session.base_fare_yer * session.min_percentage) / 100);
    const maxFare = Math.round((session.base_fare_yer * session.max_percentage) / 100);

    if (proposedFareYer < minFare || proposedFareYer > maxFare) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/amn/negotiation_range_exceeded',
        title: 'Negotiation Range Exceeded',
        status: 400,
        code: 'AMN-400-NEGOTIATION-RANGE-EXCEEDED',
        detail: `السعر المقترح يجب أن يكون بين ${minFare} و ${maxFare} YER`,
      });
    }

    // Increment round
    session.current_round += 1;
    session.status = NegotiationStatus.PENDING;

    // Calculate round expiry
    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + session.round_timeout_seconds);
    session.current_round_expires_at = expiresAt;

    // Add new round
    if (!session.rounds) {
      session.rounds = [];
    }
    session.rounds.push({
      round: session.current_round,
      proposed_fare_yer: proposedFareYer,
      proposed_percentage: Math.round((proposedFareYer / session.base_fare_yer) * 100),
      proposed_at: new Date(),
    });

    await this.negotiationRepository.update(session);

    this.logger.log('Next round proposed', {
      sessionId,
      round: session.current_round,
      proposedFare: proposedFareYer,
    });

    return this.mapToResponse(session);
  }

  /**
   * Get negotiation session
   */
  async getSession(sessionId: string, userId?: string): Promise<NegotiationResponse> {
    const session = await this.negotiationRepository.findOne(sessionId);
    if (!session) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/negotiation_not_found',
        title: 'Negotiation Session Not Found',
        status: 404,
        code: 'AMN-404-NEGOTIATION-NOT-FOUND',
      });
    }

    // Verify user has access to this session (if userId provided)
    // Only passenger or captain associated with this session can access it
    if (userId && session.passenger_id !== userId && session.captain_id !== userId) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/amn/negotiation_not_found',
        title: 'Negotiation Session Not Found',
        status: 404,
        code: 'AMN-404-NEGOTIATION-NOT-FOUND',
        detail: 'Session not found or access denied',
      });
    }

    // Check if expired
    if (
      session.status === NegotiationStatus.PENDING &&
      session.current_round_expires_at &&
      session.current_round_expires_at < new Date()
    ) {
      session.status = NegotiationStatus.EXPIRED;
      await this.negotiationRepository.update(session);
    }

    return this.mapToResponse(session);
  }

  private async getNegotiationConfig(context?: {
    cityCode?: string;
    regionCode?: string;
  }): Promise<{
    maxRounds: number;
    roundTimeoutSeconds: number;
    minPct: number;
    maxPct: number;
  }> {
    const getVar = async (key: string, defaultValue: number): Promise<number> => {
      const varOptions: { city?: string; region?: string; defaultValue: string } = {
        defaultValue: defaultValue.toString(),
      };
      if (context?.cityCode) {
        varOptions.city = context.cityCode;
      }
      if (context?.regionCode) {
        varOptions.region = context.regionCode;
      }
      const value = await this.runtimeVars.getVar(key, varOptions);
      return typeof value === 'string' ? parseInt(value, 10) : (value as number) || defaultValue;
    };

    return {
      maxRounds: await getVar('VAR_AMN_NEGOTIATION_MAX_ROUNDS', 2),
      roundTimeoutSeconds: await getVar('VAR_AMN_NEGOTIATION_ROUND_TIMEOUT_SECONDS', 90),
      minPct: await getVar('VAR_AMN_NEGOTIATION_MIN_PCT', 80),
      maxPct: await getVar('VAR_AMN_NEGOTIATION_MAX_PCT', 120),
    };
  }

  public mapToResponse(session: NegotiationSessionEntity): NegotiationResponse {
    const currentRound = session.rounds?.[session.rounds.length - 1];
    const response: NegotiationResponse = {
      session_id: session.id,
      status: session.status,
      current_round: session.current_round,
      max_rounds: session.max_rounds,
    };
    if (currentRound?.proposed_fare_yer !== undefined) {
      response.proposed_fare_yer = currentRound.proposed_fare_yer;
    }
    if (session.final_fare_yer !== undefined) {
      response.final_fare_yer = session.final_fare_yer;
    }
    if (session.current_round_expires_at) {
      response.expires_at = session.current_round_expires_at;
    }
    return response;
  }
}
