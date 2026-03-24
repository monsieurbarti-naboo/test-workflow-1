import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { TenantId } from '@shared/domain/value-objects/tenant-id';

export const CurrentOrg = createParamDecorator(
  (_data: unknown, context: ExecutionContext): TenantId => {
    const ctx = GqlExecutionContext.create(context);
    return ctx.getContext().req.tenantId;
  },
);
