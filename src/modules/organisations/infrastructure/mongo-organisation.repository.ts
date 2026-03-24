import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { OrganisationRepository } from '../domain/organisation.repository';
import { Organisation } from '../domain/organisation';
import { OrganisationDocument } from './organisation.schema';
import { OrganisationMapper } from './organisation.mapper';
import { OrganisationAlreadyExistsError, OrganisationNotFoundError } from '../domain/organisation.errors';
import { Paginated, PaginatedQueryParams } from '@shared/domain/repository.interface';

@Injectable()
export class MongoOrganisationRepository implements OrganisationRepository {
  constructor(
    @InjectModel(OrganisationDocument.name) private readonly model: Model<OrganisationDocument>,
  ) {}

  async insert(entity: Organisation | Organisation[]): Promise<void> {
    const entities = Array.isArray(entity) ? entity : [entity];
    const docs = entities.map(e => OrganisationMapper.toPersistence(e));
    try {
      await this.model.create(docs);
    } catch (error: any) {
      if (error.code === 11000) {
        const slug = docs[0]?.slug ?? 'unknown';
        throw new OrganisationAlreadyExistsError(String(slug));
      }
      throw error;
    }
  }

  async save(entity: Organisation): Promise<void> {
    const doc = OrganisationMapper.toPersistence(entity);
    try {
      const result = await this.model.findOneAndUpdate(
        { _id: entity.id },
        { $set: { name: doc.name, slug: doc.slug } },
        { new: true, timestamps: true },
      );
      if (!result) {
        throw new OrganisationNotFoundError(entity.id);
      }
    } catch (error: any) {
      if (error.code === 11000) {
        const slug = doc.slug ?? 'unknown';
        throw new OrganisationAlreadyExistsError(String(slug));
      }
      throw error;
    }
  }

  async findOneById(id: string): Promise<Organisation | null> {
    const doc = await this.model.findById(id).lean().exec();
    return doc ? OrganisationMapper.toDomain(doc as OrganisationDocument) : null;
  }

  async findAll(): Promise<Organisation[]> {
    const docs = await this.model.find().lean().exec();
    return docs.map(d => OrganisationMapper.toDomain(d as OrganisationDocument));
  }

  async findAllPaginated(params: PaginatedQueryParams): Promise<Paginated<Organisation>> {
    const [docs, count] = await Promise.all([
      this.model.find().skip(params.offset).limit(params.limit).lean().exec(),
      this.model.countDocuments().exec(),
    ]);
    return {
      data: docs.map(d => OrganisationMapper.toDomain(d as OrganisationDocument)),
      count,
      limit: params.limit,
      offset: params.offset,
    };
  }

  async findBySlug(slug: string): Promise<Organisation | null> {
    const doc = await this.model.findOne({ slug }).lean().exec();
    return doc ? OrganisationMapper.toDomain(doc as OrganisationDocument) : null;
  }

  async delete(entity: Organisation): Promise<boolean> {
    const result = await this.model.deleteOne({ _id: entity.id }).exec();
    return result.deletedCount > 0;
  }

  async transaction<T>(handler: () => Promise<T>): Promise<T> {
    const session = await this.model.db.startSession();
    try {
      session.startTransaction();
      const result = await handler();
      await session.commitTransaction();
      return result;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }
}
