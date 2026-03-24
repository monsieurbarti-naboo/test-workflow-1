import { MongooseModuleFactoryOptions } from '@nestjs/mongoose';
import { AppConfigService } from '../../config/config.service';

export const mongooseConfigFactory = (
  configService: AppConfigService,
): MongooseModuleFactoryOptions => ({
  uri: configService.get('MONGODB_URI'),
  autoIndex: configService.get('NODE_ENV') !== 'production',
});
