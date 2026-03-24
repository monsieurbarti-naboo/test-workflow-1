import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { OrganisationDocument, OrganisationSchema } from '@modules/organisations/infrastructure/organisation.schema';
import { OrgExistenceService } from './org-existence.service';
import { TenantGuard } from './tenant.guard';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: OrganisationDocument.name, schema: OrganisationSchema }]),
  ],
  providers: [OrgExistenceService, TenantGuard],
  exports: [TenantGuard, OrgExistenceService],
})
export class TenantModule {}
