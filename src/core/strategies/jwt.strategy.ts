import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Algorithm } from 'jsonwebtoken';

export interface JwtPayload {
  sub: string; // user ID
  email?: string | undefined;
  roles?: string[] | undefined;
  iat?: number | undefined;
  exp?: number | undefined;
  // Step-up authentication fields
  step_up_verified?: boolean;
  step_up_method?: 'totp' | 'sms' | 'email' | 'webauthn';
  step_up_timestamp?: number;
  step_up_expires?: number;
  // Additional context
  service_scopes?: string[];
  surface_ids?: string[];
  region?: string;
  partner_id?: string;
  store_id?: string;
  kyc_level?: 'none' | 'basic' | 'advanced';
  risk_level?: 'low' | 'medium' | 'high';
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private configService: ConfigService) {
    const alg = configService.get<string>('JWT_ALG', 'RS256') as Algorithm;
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        configService.get<string>('JWT_PUBLIC_KEY') ||
        configService.get<string>('JWT_SECRET') ||
        'secret',
      algorithms: [alg],
    });
  }

  async validate(payload: JwtPayload): Promise<JwtPayload> {
    if (!payload.sub) {
      throw new UnauthorizedException('Invalid token payload');
    }

    const result: JwtPayload = {
      sub: payload.sub,
      roles: payload.roles || [],
    };

    // Include optional fields
    if (payload.email) result.email = payload.email;
    if (payload.iat) result.iat = payload.iat;
    if (payload.exp) result.exp = payload.exp;

    // Include step-up authentication fields
    if (payload.step_up_verified !== undefined) result.step_up_verified = payload.step_up_verified;
    if (payload.step_up_method) result.step_up_method = payload.step_up_method;
    if (payload.step_up_timestamp) result.step_up_timestamp = payload.step_up_timestamp;
    if (payload.step_up_expires) result.step_up_expires = payload.step_up_expires;

    // Include additional context fields
    if (payload.service_scopes) result.service_scopes = payload.service_scopes;
    if (payload.surface_ids) result.surface_ids = payload.surface_ids;
    if (payload.region) result.region = payload.region;
    if (payload.partner_id) result.partner_id = payload.partner_id;
    if (payload.store_id) result.store_id = payload.store_id;
    if (payload.kyc_level) result.kyc_level = payload.kyc_level;
    if (payload.risk_level) result.risk_level = payload.risk_level;

    return result;
  }
}
