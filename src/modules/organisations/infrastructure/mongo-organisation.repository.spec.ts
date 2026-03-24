import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule, getModelToken } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Model } from 'mongoose';
import { MongoOrganisationRepository } from './mongo-organisation.repository';
import { OrganisationDocument, OrganisationSchema } from './organisation.schema';
import { OrganisationBuilder } from '../domain/organisation.builder';
import { OrganisationAlreadyExistsError, OrganisationNotFoundError } from '../domain/organisation.errors';

describe('MongoOrganisationRepository', () => {
  let mongod: MongoMemoryServer;
  let repo: MongoOrganisationRepository;
  let model: Model<OrganisationDocument>;
  let module: TestingModule;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    module = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongod.getUri()),
        MongooseModule.forFeature([{ name: OrganisationDocument.name, schema: OrganisationSchema }]),
      ],
      providers: [MongoOrganisationRepository],
    }).compile();

    repo = module.get(MongoOrganisationRepository);
    model = module.get(getModelToken(OrganisationDocument.name));
  });

  afterEach(async () => { await model.deleteMany({}); });

  afterAll(async () => {
    await module.close();
    await mongod.stop();
  });

  it('insert + findOneById round-trips correctly', async () => {
    const org = OrganisationBuilder.create().build();
    await repo.insert(org);
    const found = await repo.findOneById(org.id);
    expect(found).not.toBeNull();
    expect(found!.id).toBe(org.id);
    expect(found!.getProps().name).toBe(org.getProps().name);
  });

  it('insert duplicate slug throws OrganisationAlreadyExistsError', async () => {
    const org1 = OrganisationBuilder.create().withSlug('same').withId('550e8400-e29b-41d4-a716-446655440001').build();
    const org2 = OrganisationBuilder.create().withSlug('same').withId('550e8400-e29b-41d4-a716-446655440002').build();
    await repo.insert(org1);
    await expect(repo.insert(org2)).rejects.toThrow(OrganisationAlreadyExistsError);
  });

  it('save updates existing entity', async () => {
    const org = OrganisationBuilder.create().build();
    await repo.insert(org);
    org.updateName('Updated Name');
    await repo.save(org);
    const found = await repo.findOneById(org.id);
    expect(found!.getProps().name).toBe('Updated Name');
  });

  it('save throws when entity does not exist', async () => {
    const org = OrganisationBuilder.create().build();
    await expect(repo.save(org)).rejects.toThrow(OrganisationNotFoundError);
  });

  it('save with duplicate slug throws OrganisationAlreadyExistsError', async () => {
    const org1 = OrganisationBuilder.create().withSlug('taken').withId('550e8400-e29b-41d4-a716-446655440003').build();
    const org2 = OrganisationBuilder.create().withSlug('other').withId('550e8400-e29b-41d4-a716-446655440004').build();
    await repo.insert(org1);
    await repo.insert(org2);
    org2.updateSlug('taken');
    await expect(repo.save(org2)).rejects.toThrow(OrganisationAlreadyExistsError);
  });

  it('findBySlug returns matching org', async () => {
    const org = OrganisationBuilder.create().withSlug('acme').build();
    await repo.insert(org);
    const found = await repo.findBySlug('acme');
    expect(found).not.toBeNull();
    expect(found!.getProps().slug).toBe('acme');
  });

  it('delete removes entity', async () => {
    const org = OrganisationBuilder.create().build();
    await repo.insert(org);
    await repo.delete(org);
    const found = await repo.findOneById(org.id);
    expect(found).toBeNull();
  });
});
