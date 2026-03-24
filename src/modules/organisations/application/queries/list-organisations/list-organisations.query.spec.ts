import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule, getModelToken } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Model } from 'mongoose';
import { ListOrganisationsQuery, ListOrganisationsHandler } from './list-organisations.query';
import { OrganisationDocument, OrganisationSchema } from '../../../infrastructure/organisation.schema';
import { randomUUID } from 'crypto';

describe('ListOrganisationsHandler', () => {
  let mongod: MongoMemoryServer;
  let handler: ListOrganisationsHandler;
  let model: Model<OrganisationDocument>;
  let module: TestingModule;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    module = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongod.getUri()),
        MongooseModule.forFeature([{ name: OrganisationDocument.name, schema: OrganisationSchema }]),
      ],
      providers: [ListOrganisationsHandler],
    }).compile();

    handler = module.get(ListOrganisationsHandler);
    model = module.get(getModelToken(OrganisationDocument.name));
  });

  afterEach(async () => { await model.deleteMany({}); });
  afterAll(async () => { await module.close(); await mongod.stop(); });

  it('returns all organisations', async () => {
    await model.create([
      { _id: randomUUID(), name: 'Org A', slug: 'org-a' },
      { _id: randomUUID(), name: 'Org B', slug: 'org-b' },
    ]);
    const result = await handler.execute(new ListOrganisationsQuery());
    expect(result).toHaveLength(2);
  });

  it('returns empty array when no orgs exist', async () => {
    const result = await handler.execute(new ListOrganisationsQuery());
    expect(result).toEqual([]);
  });
});
