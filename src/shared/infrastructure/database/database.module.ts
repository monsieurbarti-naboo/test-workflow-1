import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppConfigService } from '../../config/config.service';
import { mongooseConfigFactory } from './mongoose.config';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      useFactory: (configService: AppConfigService) =>
        mongooseConfigFactory(configService),
      inject: [AppConfigService],
    }),
  ],
})
export class DatabaseModule {}
