import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { MongooseModule } from '@nestjs/mongoose';
import { OrganisationDocument, OrganisationSchema } from './infrastructure/organisation.schema';
import { MongoOrganisationRepository } from './infrastructure/mongo-organisation.repository';
import { ORGANISATION_REPOSITORY } from './domain/organisation.repository';
import { OrganisationResolver } from './presentation/organisation.resolver';
import { CreateOrganisationHandler } from './application/commands/create-organisation/create-organisation.command';
import { UpdateOrganisationHandler } from './application/commands/update-organisation/update-organisation.command';
import { DeleteOrganisationHandler } from './application/commands/delete-organisation/delete-organisation.command';
import { GetOrganisationHandler } from './application/queries/get-organisation/get-organisation.query';
import { ListOrganisationsHandler } from './application/queries/list-organisations/list-organisations.query';

const CommandHandlers = [CreateOrganisationHandler, UpdateOrganisationHandler, DeleteOrganisationHandler];
const QueryHandlers = [GetOrganisationHandler, ListOrganisationsHandler];

@Module({
  imports: [
    CqrsModule,
    MongooseModule.forFeature([{ name: OrganisationDocument.name, schema: OrganisationSchema }]),
  ],
  providers: [
    OrganisationResolver,
    { provide: ORGANISATION_REPOSITORY, useClass: MongoOrganisationRepository },
    ...CommandHandlers,
    ...QueryHandlers,
  ],
  exports: [ORGANISATION_REPOSITORY],
})
export class OrganisationsModule {}
