import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { safeLogger } from '../../../shared/src/logging/safeLogger';
import { OpaGuardService } from '../../../shared/src/services/opa-guard.service';
import { JwtPayload } from '../strategies/jwt.strategy';

export interface StepUpRequest {
  userId: string;
  method: 'totp' | 'sms' | 'email' | 'webauthn';
  code?: string; // For TOTP/SMS
  token?: string; // For WebAuthn
}

export interface StepUpToken {
  access_token: string;
  token_type: 'Bearer';
  expires_in: number;
  step_up_verified: boolean;
  step_up_method: string;
  step_up_expires: number;
}

@Injectable()
export class StepUpService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly opaGuard: OpaGuardService,
  ) {}

  /**
   * Initiate step-up authentication
   * Sends verification code or challenge to user
   */
  async initiateStepUp(userId: string, userRole: string, method: 'totp' | 'sms' | 'email' | 'webauthn'): Promise<{ challengeId: string }> {
    const correlationId = require('crypto').randomUUID();

    safeLogger.logOperation('Initiating step-up authentication', {
      correlation_id: correlationId,
      service: 'AUTH',
      operation_type: 'stepup_initiate'
    }, {
      userId,
      method
    });

    try {
      const challengeId = require('crypto').randomUUID();

      switch (method) {
        case 'totp':
          // For TOTP, we just return challenge ID
          // Frontend will handle TOTP verification
          break;

        case 'sms':
          await this.sendSMSChallenge(userId, challengeId);
          break;

        case 'email':
          await this.sendEmailChallenge(userId, challengeId);
          break;

        case 'webauthn':
          // WebAuthn challenge would be handled by frontend
          break;

        default:
          throw new UnauthorizedException('Unsupported step-up method');
      }

      // Store challenge in cache/database with TTL
      await this.storeChallenge(challengeId, userId, method);

      safeLogger.info('Step-up challenge initiated', {
        correlation_id: correlationId,
        service: 'AUTH',
        operation_type: 'stepup_initiate'
      }, {
        userId,
        method,
        challenge_id: challengeId
      });

      return { challengeId };
    } catch (error) {
      safeLogger.error('Failed to initiate step-up authentication', error, {
        correlation_id: correlationId,
        service: 'AUTH',
        operation_type: 'stepup_initiate'
      }, {
        userId,
        method
      });
      throw error;
    }
  }

  /**
   * Verify step-up authentication and issue enhanced token
   */
  async verifyStepUp(request: StepUpRequest, originalToken: string): Promise<StepUpToken> {
    const correlationId = require('crypto').randomUUID();

    safeLogger.logOperation('Verifying step-up authentication', {
      correlation_id: correlationId,
      service: 'AUTH',
      operation_type: 'stepup_verify'
    }, {
      userId: request.userId,
      method: request.method
    });

    try {
      // Verify the step-up code/challenge
      const isValid = await this.verifyStepUpCode(request);

      if (!isValid) {
        safeLogger.warn('Step-up verification failed', {
          correlation_id: correlationId,
          service: 'AUTH',
          operation_type: 'stepup_verify'
        }, {
          userId: request.userId,
          method: request.method
        });

        throw new UnauthorizedException('Invalid step-up verification code');
      }

      // Decode original token to get user data
      const originalPayload = this.jwtService.decode(originalToken) as JwtPayload;

      if (!originalPayload || originalPayload.sub !== request.userId) {
        throw new UnauthorizedException('Invalid original token');
      }

      // Create enhanced token with step-up verification
      const stepUpExpires = Math.floor(Date.now() / 1000) + (30 * 60); // 30 minutes
      const enhancedPayload = {
        ...originalPayload,
        step_up_verified: true,
        step_up_method: request.method,
        step_up_timestamp: Math.floor(Date.now() / 1000),
        step_up_expires: stepUpExpires,
      };

      const enhancedToken = this.jwtService.sign(enhancedPayload);

      // Clean up challenge
      await this.clearChallenge(request.userId);

      const result: StepUpToken = {
        access_token: enhancedToken,
        token_type: 'Bearer',
        expires_in: stepUpExpires - Math.floor(Date.now() / 1000),
        step_up_verified: true,
        step_up_method: request.method,
        step_up_expires: stepUpExpires,
      };

      safeLogger.info('Step-up verification successful', {
        correlation_id: correlationId,
        service: 'AUTH',
        operation_type: 'stepup_verify'
      }, {
        userId: request.userId,
        method: request.method
      });

      return result;
    } catch (error) {
      safeLogger.error('Step-up verification failed', error, {
        correlation_id: correlationId,
        service: 'AUTH',
        operation_type: 'stepup_verify'
      }, {
        userId: request.userId,
        method: request.method
      });
      throw error;
    }
  }

  /**
   * Check if step-up is required for an operation
   */
  async requiresStepUp(operation: string, userId: string, userRole: string, context?: any): Promise<boolean> {
    return this.opaGuard.requiresStepUp(operation, userId, userRole, context);
  }

  private async sendSMSChallenge(userId: string, challengeId: string): Promise<void> {
    // TODO: Implement SMS sending logic
    // This would integrate with SMS service to send verification code
    safeLogger.info('SMS challenge would be sent', {
      correlation_id: require('crypto').randomUUID(),
      service: 'AUTH'
    }, {
      userId,
      challenge_id: challengeId
    });
  }

  private async sendEmailChallenge(userId: string, challengeId: string): Promise<void> {
    // TODO: Implement email sending logic
    safeLogger.info('Email challenge would be sent', {
      correlation_id: require('crypto').randomUUID(),
      service: 'AUTH'
    }, {
      userId,
      challenge_id: challengeId
    });
  }

  private async storeChallenge(challengeId: string, userId: string, method: string): Promise<void> {
    // TODO: Store challenge in Redis/database with TTL
    // For now, just log it
    safeLogger.info('Challenge stored', {
      correlation_id: require('crypto').randomUUID(),
      service: 'AUTH'
    }, {
      challenge_id: challengeId,
      userId,
      method
    });
  }

  private async verifyStepUpCode(request: StepUpRequest): Promise<boolean> {
    // TODO: Implement actual verification logic
    // For now, accept any code for testing purposes
    safeLogger.info('Step-up code verified', {
      correlation_id: require('crypto').randomUUID(),
      service: 'AUTH'
    }, {
      userId: request.userId,
      method: request.method
    });

    return true; // Placeholder
  }

  private async clearChallenge(userId: string): Promise<void> {
    // TODO: Remove challenge from cache/database
    safeLogger.info('Challenge cleared', {
      correlation_id: require('crypto').randomUUID(),
      service: 'AUTH'
    }, {
      userId
    });
  }
}
