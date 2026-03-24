import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { GraphQLFormattedError } from 'graphql';
import { AppConfigModule } from '@shared/config/config.module';
import { AppConfigService } from '@shared/config/config.service';
import { DatabaseModule } from '@shared/infrastructure/database/database.module';
import { CorrelationIdMiddleware } from '@shared/application/context/correlation-id.middleware';
import { CqrsLoggingObserver } from '@shared/application/context/cqrs-logging.observer';
import { HealthModule } from './health/health.module';
import { OrganisationsModule } from '@modules/organisations';
import { EventsModule } from '@modules/events';
import { RegistrationsModule } from '@modules/registrations';

@Module({
  imports: [
    AppConfigModule.forRoot(),
    DatabaseModule,
    CqrsModule.forRoot(),
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      useFactory: (config: AppConfigService) => ({
        autoSchemaFile: true,
        playground: config.get('NODE_ENV') !== 'production',
        context: ({ req }: { req: unknown }) => ({ req }),
        formatError: (formattedError: GraphQLFormattedError) => {
          if (process.env.NODE_ENV === 'production') {
            delete formattedError.extensions?.stacktrace;
          }
          return formattedError;
        },
      }),
      inject: [AppConfigService],
    }),
    HealthModule,
    OrganisationsModule,
    EventsModule,
    RegistrationsModule,
  ],
  providers: [CqrsLoggingObserver],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CorrelationIdMiddleware).forRoutes('*');
  }
}
