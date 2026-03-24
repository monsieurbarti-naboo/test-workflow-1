import { UpdateOrganisationCommand, UpdateOrganisationHandler } from './update-organisation.command';
import { InMemoryOrganisationRepository } from '../../../infrastructure/in-memory-organisation.repository';
import { OrganisationBuilder } from '../../../domain/organisation.builder';
import { OrganisationNotFoundError } from '../../../domain/organisation.errors';

describe('UpdateOrganisationHandler', () => {
  let handler: UpdateOrganisationHandler;
  let repo: InMemoryOrganisationRepository;

  beforeEach(() => {
    repo = new InMemoryOrganisationRepository();
    handler = new UpdateOrganisationHandler(repo);
  });

  it('updates name without changing slug', async () => {
    const org = OrganisationBuilder.create().withName('Old').withSlug('old').build();
    await repo.insert(org);
    const result = await handler.execute(new UpdateOrganisationCommand({ id: org.id, input: { name: 'New Name' } }));
    expect(result.getProps().name).toBe('New Name');
    expect(result.getProps().slug).toBe('old');
  });

  it('updates slug directly', async () => {
    const org = OrganisationBuilder.create().withName('Test').withSlug('old').build();
    await repo.insert(org);
    const result = await handler.execute(new UpdateOrganisationCommand({ id: org.id, input: { slug: 'new-slug' } }));
    expect(result.getProps().slug).toBe('new-slug');
  });

  it('throws OrganisationNotFoundError for non-existent id', async () => {
    await expect(
      handler.execute(new UpdateOrganisationCommand({ id: 'non-existent', input: { name: 'X' } }))
    ).rejects.toThrow(OrganisationNotFoundError);
  });

  it('no-op when input is empty', async () => {
    const org = OrganisationBuilder.create().withName('Test').withSlug('test').build();
    await repo.insert(org);
    const result = await handler.execute(new UpdateOrganisationCommand({ id: org.id, input: {} }));
    expect(result.getProps().name).toBe('Test');
    expect(result.getProps().slug).toBe('test');
  });
});
