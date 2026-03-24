import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { EventBus, CommandBus, QueryBus } from '@nestjs/cqrs';
import { Subscription } from 'rxjs';
import { AppRequestContext } from './app-request-context';

@Injectable()
export class CqrsLoggingObserver implements OnModuleDestroy {
  private readonly logger = new Logger(CqrsLoggingObserver.name);
  private readonly subscriptions: Subscription[] = [];

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
    private readonly eventBus: EventBus,
  ) {
    this.observe();
  }

  onModuleDestroy(): void {
    for (const sub of this.subscriptions) {
      sub.unsubscribe();
    }
  }

  private observe(): void {
    this.subscriptions.push(
      this.commandBus.subject$.subscribe((command) => {
        this.logger.log({
          type: 'command',
          name: command.constructor.name,
          correlationId: AppRequestContext.getCorrelationId(),
          params: { ...command },
        });
      }),
    );

    this.subscriptions.push(
      this.queryBus.subject$.subscribe((query) => {
        this.logger.log({
          type: 'query',
          name: query.constructor.name,
          correlationId: AppRequestContext.getCorrelationId(),
          params: { ...query },
        });
      }),
    );

    this.subscriptions.push(
      this.eventBus.subject$.subscribe((event) => {
        this.logger.log({
          type: 'event',
          name: event.constructor.name,
          correlationId: AppRequestContext.getCorrelationId(),
          params: { ...event },
        });
      }),
    );
  }
}
