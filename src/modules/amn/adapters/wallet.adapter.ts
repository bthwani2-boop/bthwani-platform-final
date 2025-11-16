import { Injectable } from '@nestjs/common';
import { LoggerService } from '../../../core/services/logger.service';

/**
 * AMN Wallet Adapter
 *
 * Integrates with WLT service for ride charges and driver payouts
 */
@Injectable()
export class AmnWalletAdapter {
  constructor(private readonly logger: LoggerService) {}

  async chargePassenger(
    passengerId: string,
    amountYer: number,
    tripId: string,
    idempotencyKey: string,
  ): Promise<{ transactionId: string }> {
    this.logger.log('Charge passenger for trip', {
      passengerId,
      amountYer,
      tripId,
      idempotencyKey,
    });

    // TODO: Integrate with WLT service
    return {
      transactionId: `txn_${Date.now()}`,
    };
  }

  async payoutCaptain(
    captainId: string,
    amountYer: number,
    tripId: string,
    idempotencyKey: string,
  ): Promise<{ transactionId: string }> {
    this.logger.log('Payout captain for trip', {
      captainId,
      amountYer,
      tripId,
      idempotencyKey,
    });

    // TODO: Integrate with WLT service
    return {
      transactionId: `txn_${Date.now()}`,
    };
  }
}

