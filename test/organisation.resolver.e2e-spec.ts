import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { MongooseModule } from '@nestjs/mongoose';
import { GraphQLFormattedError } from 'graphql';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { OrganisationsModule } from '@modules/organisations';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      useFactory: () => ({ uri: process.env.TEST_MONGO_URI }),
    }),
    CqrsModule.forRoot(),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      context: ({ req }: { req: unknown }) => ({ req }),
      formatError: (formattedError: GraphQLFormattedError) => formattedError,
    }),
    OrganisationsModule,
  ],
})
class TestAppModule {}

describe('Organisation Resolver (e2e)', () => {
  let app: INestApplication;
  let mongod: MongoMemoryServer;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    process.env.TEST_MONGO_URI = mongod.getUri();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [TestAppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  }, 30000);

  afterAll(async () => {
    await app.close();
    await mongod.stop();
  });

  const gql = (query: string, variables?: Record<string, unknown>) =>
    request(app.getHttpServer())
      .post('/graphql')
      .set('Content-Type', 'application/json')
      .send({ query, variables });

  it('full CRUD lifecycle', async () => {
    // 1. Create
    const createRes = await gql(`
      mutation {
        createOrganisation(input: { name: "Acme Corp" }) {
          id name slug createdAt updatedAt
        }
      }
    `);
    expect(createRes.status).toBe(200);
    expect(createRes.body.errors).toBeUndefined();
    expect(createRes.body.data.createOrganisation.slug).toBe('acme-corp');
    const orgId: string = createRes.body.data.createOrganisation.id;

    // 2. Get by ID
    const getRes = await gql(`
      query {
        organisation(id: "${orgId}") { id name slug }
      }
    `);
    expect(getRes.status).toBe(200);
    expect(getRes.body.errors).toBeUndefined();
    expect(getRes.body.data.organisation.name).toBe('Acme Corp');

    // 3. Update name (slug unchanged)
    const updateRes = await gql(`
      mutation {
        updateOrganisation(id: "${orgId}", input: { name: "Acme Updated" }) {
          id name slug
        }
      }
    `);
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.errors).toBeUndefined();
    expect(updateRes.body.data.updateOrganisation.name).toBe('Acme Updated');
    expect(updateRes.body.data.updateOrganisation.slug).toBe('acme-corp');

    // 4. List all
    const listRes = await gql(`
      query {
        organisations { id name slug }
      }
    `);
    expect(listRes.status).toBe(200);
    expect(listRes.body.errors).toBeUndefined();
    expect(listRes.body.data.organisations.length).toBeGreaterThanOrEqual(1);

    // 5. Delete
    const deleteRes = await gql(`
      mutation {
        deleteOrganisation(id: "${orgId}")
      }
    `);
    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body.errors).toBeUndefined();
    expect(deleteRes.body.data.deleteOrganisation).toBe(true);

    // 6. Get deleted → error
    const getDeletedRes = await gql(`
      query {
        organisation(id: "${orgId}") { id }
      }
    `);
    expect(getDeletedRes.status).toBe(200);
    expect(getDeletedRes.body.errors).toBeDefined();
    expect(getDeletedRes.body.errors[0].extensions.code).toBe('ORGANISATION.NOT_FOUND');
  });

  it('createOrganisation with duplicate slug returns ORGANISATION.ALREADY_EXISTS', async () => {
    const firstRes = await gql(`
      mutation {
        createOrganisation(input: { name: "Unique Org" }) { id }
      }
    `);
    expect(firstRes.status).toBe(200);
    expect(firstRes.body.errors).toBeUndefined();

    const dupRes = await gql(`
      mutation {
        createOrganisation(input: { name: "Unique Org" }) { id }
      }
    `);
    expect(dupRes.status).toBe(200);
    expect(dupRes.body.errors).toBeDefined();
    expect(dupRes.body.errors[0].extensions.code).toBe('ORGANISATION.ALREADY_EXISTS');
  });
});
