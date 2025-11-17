import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { LoggerService } from '../../../core/services/logger.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PartnerIdentityAdapter } from '../adapters/partner-identity.adapter';
import { PartnerRepository } from '../repositories/partner.repository';
import { PartnerBranchRepository } from '../repositories/partner-branch.repository';
import { PartnerStatus } from '../entities/partner.entity';

export interface PartnerLoginRequest {
  phone: string;
  otp: string;
}

export interface PartnerLoginResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  partner: {
    id: string;
    name?: string;
    store_name?: string;
    status: string;
    roles: string[];
  };
}

export interface PartnerRefreshRequest {
  refresh_token: string;
}

@Injectable()
export class PartnerAuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly logger: LoggerService,
    private readonly identityAdapter: PartnerIdentityAdapter,
    private readonly partnerRepository: PartnerRepository,
    private readonly branchRepository: PartnerBranchRepository,
  ) {}

  async login(request: PartnerLoginRequest): Promise<PartnerLoginResponse> {
    const { phone, otp } = request;

    // Verify OTP with Identity service
    const authResult = await this.identityAdapter.verifyOtp(phone, otp);

    if (!authResult.authenticated) {
      throw new UnauthorizedException({
        type: 'https://errors.bthwani.com/partner/invalid_otp',
        title: 'Invalid OTP',
        status: 401,
        code: 'PARTNER-OTP-INVALID',
        detail: 'رمز التحقق غير صحيح',
      });
    }

    // Fetch partner from repository
    const partner = await this.partnerRepository.findByIdentityUserId(
      authResult.partner_id,
    );

    if (!partner) {
      throw new UnauthorizedException({
        type: 'https://errors.bthwani.com/partner/not_found',
        title: 'Partner not found',
        status: 404,
        code: 'PARTNER-NOT-FOUND',
        detail: 'الشريك غير موجود',
      });
    }

    if (partner.status !== PartnerStatus.ACTIVE) {
      throw new UnauthorizedException({
        type: 'https://errors.bthwani.com/partner/inactive',
        title: 'Partner account is not active',
        status: 403,
        code: 'PARTNER-INACTIVE',
        detail: 'حساب الشريك غير نشط',
      });
    }

    const roles = partner.roles || ['partner', 'owner'];
    const payload = {
      sub: partner.id,
      phone: partner.phone,
      roles,
      type: 'partner',
    };

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: '24h',
    });

    const refreshToken = this.jwtService.sign(
      { sub: partner.id, type: 'refresh' },
      {
        expiresIn: '7d',
      },
    );

    this.logger.log('Partner login successful', { partnerId: partner.id, phone });

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_in: 86400, // 24 hours
      partner: {
        id: partner.id,
        ...(partner.name ? { name: partner.name } : {}),
        ...(partner.store_name ? { store_name: partner.store_name } : {}),
        status: partner.status,
        roles,
      },
    };
  }

  async refresh(request: PartnerRefreshRequest): Promise<PartnerLoginResponse> {
    const { refresh_token } = request;

    try {
      // Try to refresh via Identity service first
      const refreshResult = await this.identityAdapter.refreshToken(refresh_token);

      // Verify the token to get partner ID
      const payload = this.jwtService.verify(refresh_token);
      if (payload.type !== 'refresh') {
        throw new UnauthorizedException('Invalid refresh token');
      }

      // Fetch partner from repository
      const partner = await this.partnerRepository.findById(payload.sub);

      if (!partner || partner.status !== PartnerStatus.ACTIVE) {
        throw new UnauthorizedException('Partner not found or inactive');
      }

      const roles = partner.roles || ['partner', 'owner'];
      const newPayload = {
        sub: partner.id,
        roles,
        type: 'partner',
      };

      const accessToken = this.jwtService.sign(newPayload, {
        expiresIn: '24h',
      });

      const newRefreshToken = this.jwtService.sign(
        { sub: partner.id, type: 'refresh' },
        {
          expiresIn: '7d',
        },
      );

      this.logger.log('Partner token refreshed', { partnerId: partner.id });

      return {
        access_token: accessToken,
        refresh_token: newRefreshToken,
        expires_in: 86400,
        partner: {
          id: partner.id,
          ...(partner.name ? { name: partner.name } : {}),
          ...(partner.store_name ? { store_name: partner.store_name } : {}),
          status: partner.status,
          roles,
        },
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  async getProfile(partnerId: string): Promise<{
    id: string;
    name?: string;
    store_name?: string;
    status: string;
    services: string[];
    branches?: Array<{ id: string; name: string; address?: string }>;
  }> {
    const partner = await this.partnerRepository.findById(partnerId);

    if (!partner) {
      throw new BadRequestException('Partner not found');
    }

    // Fetch branches
    const branches = await this.branchRepository.findActiveByPartnerId(partnerId);

    return {
      id: partner.id,
      ...(partner.name ? { name: partner.name } : {}),
      ...(partner.store_name ? { store_name: partner.store_name } : {}),
      status: partner.status,
      services: partner.services || ['DSH', 'ARB'],
      branches: branches.map((b: any) => ({
        id: b.id,
        name: b.name,
        ...(b.address ? { address: b.address } : {}),
      })),
    };
  }
}

