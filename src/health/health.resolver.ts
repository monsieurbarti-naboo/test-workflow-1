import { Resolver, Query, ObjectType, Field } from '@nestjs/graphql';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';

@ObjectType()
export class HealthStatus {
  @Field() status!: string;
  @Field() db!: string;
  @Field() timestamp!: string;
}

@Resolver()
export class HealthResolver {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  @Query(() => HealthStatus)
  async health(): Promise<HealthStatus> {
    const isConnected = this.connection.readyState === 1;
    return {
      status: isConnected ? 'ok' : 'error',
      db: isConnected ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    };
  }
}
