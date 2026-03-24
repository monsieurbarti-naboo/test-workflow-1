import { Injectable, CanActivate, ExecutionContext, ForbiddenException, NotFoundException } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { TenantId } from '@shared/domain/value-objects/tenant-id';
import { OrgExistenceService } from './org-existence.service';

@Injectable()
export class TenantGuard implements CanActivate {
  constructor(private readonly orgExistence: OrgExistenceService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const ctx = GqlExecutionContext.create(context);
    const req = ctx.getContext().req;
    const orgId = req.headers['x-org-id'];

    if (!orgId) {
      throw new ForbiddenException('X-Org-Id header is required');
    }

    let tenantId: TenantId;
    try {
      tenantId = TenantId.create(orgId);
    } catch {
      throw new ForbiddenException('Invalid X-Org-Id format');
    }

    const exists = await this.orgExistence.exists(tenantId.value);
    if (!exists) {
      throw new NotFoundException(`Organisation "${orgId}" not found`);
    }

    req.tenantId = tenantId;
    return true;
  }
}
