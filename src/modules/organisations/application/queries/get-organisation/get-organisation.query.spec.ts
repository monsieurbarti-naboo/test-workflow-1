import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule, getModelToken } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Model } from 'mongoose';
import { GetOrganisationQuery, GetOrganisationHandler } from './get-organisation.query';
import { OrganisationDocument, OrganisationSchema } from '../../../infrastructure/organisation.schema';
import { OrganisationNotFoundError } from '../../../domain/organisation.errors';
import { randomUUID } from 'crypto';

describe('GetOrganisationHandler', () => {
  let mongod: MongoMemoryServer;
  let handler: GetOrganisationHandler;
  let model: Model<OrganisationDocument>;
  let module: TestingModule;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    module = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongod.getUri()),
        MongooseModule.forFeature([{ name: OrganisationDocument.name, schema: OrganisationSchema }]),
      ],
      providers: [GetOrganisationHandler],
    }).compile();

    handler = module.get(GetOrganisationHandler);
    model = module.get(getModelToken(OrganisationDocument.name));
  });

  afterEach(async () => { await model.deleteMany({}); });
  afterAll(async () => { await module.close(); await mongod.stop(); });

  it('returns org by id', async () => {
    const id = randomUUID();
    await model.create({ _id: id, name: 'Test', slug: 'test' });
    const result = await handler.execute(new GetOrganisationQuery(id));
    expect(result._id).toBe(id);
    expect(result.name).toBe('Test');
  });

  it('throws OrganisationNotFoundError for non-existent id', async () => {
    await expect(handler.execute(new GetOrganisationQuery(randomUUID()))).rejects.toThrow(OrganisationNotFoundError);
  });
});
