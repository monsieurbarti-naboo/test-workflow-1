import { IQuery, IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { OrganisationDocument } from '../../../infrastructure/organisation.schema';
import { OrganisationNotFoundError } from '../../../domain/organisation.errors';

export class GetOrganisationQuery implements IQuery {
  constructor(public readonly id: string) {}
}

@QueryHandler(GetOrganisationQuery)
export class GetOrganisationHandler implements IQueryHandler<GetOrganisationQuery> {
  constructor(
    @InjectModel(OrganisationDocument.name) private readonly model: Model<OrganisationDocument>,
  ) {}

  async execute(query: GetOrganisationQuery) {
    const doc = await this.model.findById(query.id).lean().exec();
    if (!doc) {
      throw new OrganisationNotFoundError(query.id);
    }
    return doc;
  }
}
