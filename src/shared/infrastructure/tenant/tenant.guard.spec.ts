import { TenantGuard } from './tenant.guard';
import { OrgExistenceService } from './org-existence.service';
import { ExecutionContext, ForbiddenException, NotFoundException } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';

// Mock GqlExecutionContext
vi.mock('@nestjs/graphql', () => ({
  GqlExecutionContext: {
    create: vi.fn(),
  },
}));

describe('TenantGuard', () => {
  let guard: TenantGuard;
  let orgExistence: { exists: ReturnType<typeof vi.fn> };
  let mockReq: { headers: Record<string, string>; tenantId?: unknown };

  beforeEach(() => {
    orgExistence = { exists: vi.fn() };
    guard = new TenantGuard(orgExistence as unknown as OrgExistenceService);
    mockReq = { headers: {} };

    (GqlExecutionContext.create as ReturnType<typeof vi.fn>).mockReturnValue({
      getContext: () => ({ req: mockReq }),
    });
  });

  it('allows request with valid X-Org-Id for existing org', async () => {
    mockReq.headers['x-org-id'] = '550e8400-e29b-41d4-a716-446655440000';
    orgExistence.exists.mockResolvedValue(true);

    const result = await guard.canActivate({} as ExecutionContext);
    expect(result).toBe(true);
    expect(mockReq.tenantId).toBeDefined();
  });

  it('throws ForbiddenException when X-Org-Id header is missing', async () => {
    await expect(guard.canActivate({} as ExecutionContext)).rejects.toThrow(ForbiddenException);
  });

  it('throws NotFoundException when org does not exist', async () => {
    mockReq.headers['x-org-id'] = '550e8400-e29b-41d4-a716-446655440000';
    orgExistence.exists.mockResolvedValue(false);

    await expect(guard.canActivate({} as ExecutionContext)).rejects.toThrow(NotFoundException);
  });

  it('attaches TenantId to request', async () => {
    mockReq.headers['x-org-id'] = '550e8400-e29b-41d4-a716-446655440000';
    orgExistence.exists.mockResolvedValue(true);

    await guard.canActivate({} as ExecutionContext);
    expect(mockReq.tenantId).toBeDefined();
    expect((mockReq.tenantId as any).value).toBe('550e8400-e29b-41d4-a716-446655440000');
  });
});
