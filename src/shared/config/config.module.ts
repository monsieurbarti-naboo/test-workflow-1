import { Global, Module, Logger } from '@nestjs/common';
import { configSchema } from './config.schema';
import { AppConfigService } from './config.service';

@Global()
@Module({})
export class AppConfigModule {
  private static readonly logger = new Logger(AppConfigModule.name);

  static forRoot() {
    const result = configSchema.safeParse(process.env);
    if (!result.success) {
      AppConfigModule.logger.error(
        'Invalid environment configuration:\n' +
          result.error.issues
            .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
            .join('\n'),
      );
      throw new Error('Invalid environment configuration:\n' + result.error.issues.map(i => '  - ' + i.path.join('.') + ': ' + i.message).join('\n'));
    }

    return {
      module: AppConfigModule,
      providers: [
        { provide: 'APP_CONFIG', useValue: result.data },
        {
          provide: AppConfigService,
          useFactory: () => new AppConfigService(result.data),
        },
      ],
      exports: [AppConfigService, 'APP_CONFIG'],
    };
  }
}
