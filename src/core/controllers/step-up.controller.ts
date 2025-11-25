import { Controller, Post, Body, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { StepUpService, StepUpRequest, StepUpToken } from '../services/step-up.service';
import { safeLogger } from '../../../shared/src/logging/safeLogger';

@Controller('auth/step-up')
@UseGuards(JwtAuthGuard)
export class StepUpController {
  constructor(private readonly stepUpService: StepUpService) {}

  @Post('initiate')
  @HttpCode(HttpStatus.OK)
  async initiateStepUp(
    @Body() body: { method: 'totp' | 'sms' | 'email' | 'webauthn' },
    @Req() req: any,
  ) {
    const correlationId = require('crypto').randomUUID();

    safeLogger.logOperation('Step-up initiation requested', {
      correlation_id: correlationId,
      service: 'AUTH',
      operation_type: 'stepup_initiate_api'
    }, {
      user_id: req.user.sub,
      method: body.method
    });

    try {
      const result = await this.stepUpService.initiateStepUp(
        req.user.sub,
        req.user.roles?.[0] || 'user',
        body.method
      );

      safeLogger.info('Step-up initiation successful', {
        correlation_id: correlationId,
        service: 'AUTH',
        operation_type: 'stepup_initiate_api'
      }, {
        user_id: req.user.sub,
        method: body.method
      });

      return {
        success: true,
        data: result,
        trace_id: correlationId
      };
    } catch (error) {
      safeLogger.error('Step-up initiation failed', error, {
        correlation_id: correlationId,
        service: 'AUTH',
        operation_type: 'stepup_initiate_api'
      }, {
        user_id: req.user.sub,
        method: body.method
      });

      throw error;
    }
  }

  @Post('verify')
  @HttpCode(HttpStatus.OK)
  async verifyStepUp(
    @Body() body: StepUpRequest & { original_token: string },
    @Req() req: any,
  ) {
    const correlationId = require('crypto').randomUUID();

    safeLogger.logOperation('Step-up verification requested', {
      correlation_id: correlationId,
      service: 'AUTH',
      operation_type: 'stepup_verify_api'
    }, {
      user_id: req.user.sub,
      method: body.method
    });

    try {
      const result = await this.stepUpService.verifyStepUp({
        userId: req.user.sub,
        method: body.method,
        code: body.code,
        token: body.token,
      }, body.original_token);

      safeLogger.info('Step-up verification successful', {
        correlation_id: correlationId,
        service: 'AUTH',
        operation_type: 'stepup_verify_api'
      }, {
        user_id: req.user.sub,
        method: body.method
      });

      return {
        success: true,
        data: result,
        trace_id: correlationId
      };
    } catch (error) {
      safeLogger.error('Step-up verification failed', error, {
        correlation_id: correlationId,
        service: 'AUTH',
        operation_type: 'stepup_verify_api'
      }, {
        user_id: req.user.sub,
        method: body.method
      });

      throw error;
    }
  }

  @Post('check')
  @HttpCode(HttpStatus.OK)
  async checkStepUpRequirement(
    @Body() body: { operation: string; context?: any },
    @Req() req: any,
  ) {
    const correlationId = require('crypto').randomUUID();

    try {
      const requiresStepUp = await this.stepUpService.requiresStepUp(
        body.operation,
        req.user.sub,
        req.user.roles?.[0] || 'user',
        body.context
      );

      return {
        success: true,
        data: {
          requires_step_up: requiresStepUp,
          current_step_up_verified: req.user.step_up_verified || false,
          step_up_method: req.user.step_up_method,
          step_up_expires: req.user.step_up_expires
        },
        trace_id: correlationId
      };
    } catch (error) {
      safeLogger.error('Step-up check failed', error, {
        correlation_id: correlationId,
        service: 'AUTH'
      }, {
        user_id: req.user.sub,
        operation: body.operation
      });

      throw error;
    }
  }
}
