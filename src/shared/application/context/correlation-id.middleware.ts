import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { AppRequestContext } from './app-request-context';

const CORRELATION_ID_HEADER = 'x-correlation-id';

@Injectable()
export class CorrelationIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    AppRequestContext.run(() => {
      const incomingId = req.headers[CORRELATION_ID_HEADER] as string | undefined;
      if (incomingId) {
        AppRequestContext.setCorrelationId(incomingId);
      }
      const correlationId = AppRequestContext.getCorrelationId();
      res.setHeader(CORRELATION_ID_HEADER, correlationId);
      next();
    });
  }
}
