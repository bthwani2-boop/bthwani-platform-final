import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class LoggerService extends Logger {
  constructor() {
    super();
  }

  log(message: string, context?: Record<string, any>) {
    super.log(message, JSON.stringify(context));
  }

  error(message: string, trace?: string, context?: Record<string, any>) {
    super.error(message, trace, JSON.stringify(context));
  }

  warn(message: string, context?: Record<string, any>) {
    super.warn(message, JSON.stringify(context));
  }

  debug(message: string, context?: Record<string, any>) {
    super.debug(message, JSON.stringify(context));
  }

  verbose(message: string, context?: Record<string, any>) {
    super.verbose(message, JSON.stringify(context));
  }
}
