import { Test, TestingModule } from '@nestjs/testing';
import { HealthResolver } from './health.resolver';
import { getConnectionToken } from '@nestjs/mongoose';

describe('HealthResolver', () => {
  let resolver: HealthResolver;
  let mockConnection: { readyState: number };

  beforeEach(async () => {
    mockConnection = { readyState: 1 };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HealthResolver,
        { provide: getConnectionToken(), useValue: mockConnection },
      ],
    }).compile();

    resolver = module.get<HealthResolver>(HealthResolver);
  });

  it('should return healthy status when DB is connected', async () => {
    mockConnection.readyState = 1;
    const result = await resolver.health();
    expect(result.status).toBe('ok');
    expect(result.db).toBe('connected');
    expect(result.timestamp).toBeDefined();
  });

  it('should return degraded status when DB is disconnected', async () => {
    mockConnection.readyState = 0;
    const result = await resolver.health();
    expect(result.status).toBe('error');
    expect(result.db).toBe('disconnected');
    expect(result.timestamp).toBeDefined();
  });
});
