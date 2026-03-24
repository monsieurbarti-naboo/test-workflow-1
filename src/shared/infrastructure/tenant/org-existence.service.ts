import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { OrganisationDocument } from '@modules/organisations/infrastructure/organisation.schema';

@Injectable()
export class OrgExistenceService {
  constructor(
    @InjectModel(OrganisationDocument.name) private readonly orgModel: Model<OrganisationDocument>,
  ) {}

  async exists(orgId: string): Promise<boolean> {
    const count = await this.orgModel.countDocuments({ _id: orgId }).exec();
    return count > 0;
  }
}
