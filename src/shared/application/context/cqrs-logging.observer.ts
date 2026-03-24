import { Injectable, Logger } from '@nestjs/common';
import { EventBus, CommandBus, QueryBus } from '@nestjs/cqrs';
import { AppRequestContext } from './app-request-context';

@Injectable()
export class CqrsLoggingObserver {
  private readonly logger = new Logger(CqrsLoggingObserver.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
    private readonly eventBus: EventBus,
  ) {
    this.commandBus.register([]);
    this.observe();
  }

  private observe(): void {
    this.commandBus.subject$.subscribe((command) => {
      this.logger.log({
        type: 'command',
        name: command.constructor.name,
        correlationId: AppRequestContext.getCorrelationId(),
      });
    });

    this.queryBus.subject$.subscribe((query) => {
      this.logger.log({
        type: 'query',
        name: query.constructor.name,
        correlationId: AppRequestContext.getCorrelationId(),
      });
    });

    this.eventBus.subject$.subscribe((event) => {
      this.logger.log({
        type: 'event',
        name: event.constructor.name,
        correlationId: AppRequestContext.getCorrelationId(),
      });
    });
  }
}
