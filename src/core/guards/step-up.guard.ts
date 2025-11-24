import { Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtAuthGuard } from './jwt-auth.guard';

@Injectable()
export class StepUpGuard extends JwtAuthGuard {
  constructor(reflector: Reflector) {
    super(reflector);
  }

  // TODO: أضف منطق step-up الفعلي لاحقًا (2FA / re-auth) إذا احتجت
}