import { Injectable } from '@nestjs/common';
import { AppConfig } from './config.schema';

@Injectable()
export class AppConfigService {
  constructor(private readonly config: AppConfig) {}

  get<K extends keyof AppConfig>(key: K): AppConfig[K] {
    return this.config[key];
  }

  getAll(): Readonly<AppConfig> {
    return Object.freeze({ ...this.config });
  }
}
