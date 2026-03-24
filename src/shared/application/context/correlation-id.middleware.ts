import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { AppRequestContext } from './app-request-context';

const CORRELATION_ID_HEADER = 'x-correlation-id';
const UUID_V4_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

@Injectable()
export class CorrelationIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    AppRequestContext.run(() => {
      const incomingId = req.headers[CORRELATION_ID_HEADER] as string | undefined;
      if (incomingId && UUID_V4_REGEX.test(incomingId)) {
        AppRequestContext.setCorrelationId(incomingId);
      }
      const correlationId = AppRequestContext.getCorrelationId();
      res.setHeader(CORRELATION_ID_HEADER, correlationId);
      next();
    });
  }
}
