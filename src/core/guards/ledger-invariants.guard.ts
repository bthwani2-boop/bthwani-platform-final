import {
  Injectable,
  CanActivate,
  ExecutionContext,
  BadRequestException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

/**
 * Guard to enforce ledger invariants
 * G-LEDGER-INVARIANTS: Ensures double-entry bookkeeping rules
 */
@Injectable()
export class LedgerInvariantsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const body = request.body;

    // Only check for journal entry creation
    if (request.url?.includes('/fin/journal') && request.method === 'POST') {
      if (body.lines && Array.isArray(body.lines)) {
        // Calculate total debits and credits
        const totalDebit = body.lines.reduce(
          (sum: number, line: { debit?: number }) =>
            sum + (line.debit || 0),
          0,
        );
        const totalCredit = body.lines.reduce(
          (sum: number, line: { credit?: number }) =>
            sum + (line.credit || 0),
          0,
        );

        // Check balance
        if (totalDebit !== totalCredit) {
          throw new BadRequestException({
            type: 'https://api.bthwani.com/problems/ledger-invariant-violation',
            title: 'Ledger Invariant Violation',
            status: 400,
            code: 'G-LEDGER-INVARIANTS',
            detail: `Journal entry is not balanced: debits=${totalDebit}, credits=${totalCredit}`,
          });
        }

        // Check that each line has either debit or credit (not both, not neither)
        for (const line of body.lines) {
          const hasDebit = line.debit && line.debit > 0;
          const hasCredit = line.credit && line.credit > 0;

          if (hasDebit && hasCredit) {
            throw new BadRequestException({
              type: 'https://api.bthwani.com/problems/ledger-invariant-violation',
              title: 'Ledger Invariant Violation',
              status: 400,
              code: 'G-LEDGER-INVARIANTS',
              detail: 'Journal line cannot have both debit and credit',
            });
          }

          if (!hasDebit && !hasCredit) {
            throw new BadRequestException({
              type: 'https://api.bthwani.com/problems/ledger-invariant-violation',
              title: 'Ledger Invariant Violation',
              status: 400,
              code: 'G-LEDGER-INVARIANTS',
              detail: 'Journal line must have either debit or credit',
            });
          }
        }
      }
    }

    return true;
  }
}

