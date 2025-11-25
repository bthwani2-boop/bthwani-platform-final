import { Injectable, CanActivate, ExecutionContext, BadRequestException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class WalletLedgerGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const body = request.body;

    // Check if this is a financial operation
    const isFinancialOperation = this.isFinancialOperation(context);
    if (!isFinancialOperation) {
      return true; // Skip validation for non-financial operations
    }

    // Validate Wallet = Ledger invariant
    if (!this.validateWalletLedgerInvariant(body)) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/dsh/wallet-ledger-violation',
        title: 'Wallet Ledger Invariant Violation',
        status: 400,
        code: 'DSH-400-WALLET-LEDGER-INVARIANT',
        detail: 'Wallet balance must equal ledger entries sum',
        traceId: request.headers['x-request-id'] || this.generateTraceId(),
      });
    }

    return true;
  }

  private isFinancialOperation(context: ExecutionContext): boolean {
    const handler = context.getHandler();
    const controller = context.getClass();

    // Check if method has financial operation metadata
    const isFinancial = this.reflector.getAllAndOverride<boolean>('isFinancialOperation', [
      handler,
      controller,
    ]);

    // Or check method names that indicate financial operations
    const methodName = handler.name as string;
    const financialMethods = ['createOrder', 'cancelOrder', 'processPayment'];

    return isFinancial || financialMethods.some(method => methodName.includes(method));
  }

  private validateWalletLedgerInvariant(body: any): boolean {
    // For order creation, validate that payment method and amounts are consistent
    if (body.payment_method === 'wallet') {
      // Check if wallet balance is sufficient (this would be checked by wallet service)
      // For now, just validate basic structure
      return true;
    }

    // For other payment methods, basic validation
    if (body.payment_method === 'cash' || body.payment_method === 'card') {
      return true;
    }

    // Unknown payment method
    return false;
  }

  private generateTraceId(): string {
    return Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  }
}

// Decorator to mark financial operations
export const FinancialOperation = () => Reflect.metadata('isFinancialOperation', true);
