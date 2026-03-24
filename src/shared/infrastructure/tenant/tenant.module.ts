import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { OrganisationDocument, OrganisationSchema } from '@modules/organisations/infrastructure/organisation.schema';
import { OrgExistenceService } from './org-existence.service';
import { TenantGuard } from './tenant.guard';

// TenantModule is NOT imported in AppModule directly.
// Organisation mutations/queries do not require X-Org-Id header — orgs are top-level entities.
// TenantGuard is only applied to org-scoped resolvers in later slices (S03+).
// Consuming feature modules (S03+) import TenantModule themselves.
@Module({
  imports: [
    MongooseModule.forFeature([{ name: OrganisationDocument.name, schema: OrganisationSchema }]),
  ],
  providers: [OrgExistenceService, TenantGuard],
  exports: [TenantGuard, OrgExistenceService],
})
export class TenantModule {}
