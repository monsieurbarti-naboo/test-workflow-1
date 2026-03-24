import { IQuery, IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { OrganisationDocument } from '../../../infrastructure/organisation.schema';

export class ListOrganisationsQuery implements IQuery {}

@QueryHandler(ListOrganisationsQuery)
export class ListOrganisationsHandler implements IQueryHandler<ListOrganisationsQuery> {
  constructor(
    @InjectModel(OrganisationDocument.name) private readonly model: Model<OrganisationDocument>,
  ) {}

  async execute(_query: ListOrganisationsQuery) {
    return this.model.find().lean().exec();
  }
}
