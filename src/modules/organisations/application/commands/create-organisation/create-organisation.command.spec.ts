import { CreateOrganisationCommand, CreateOrganisationHandler } from './create-organisation.command';
import { InMemoryOrganisationRepository } from '../../../infrastructure/in-memory-organisation.repository';

describe('CreateOrganisationHandler', () => {
  let handler: CreateOrganisationHandler;
  let repo: InMemoryOrganisationRepository;

  beforeEach(() => {
    repo = new InMemoryOrganisationRepository();
    handler = new CreateOrganisationHandler(repo);
  });

  it('creates org with auto-generated slug from name', async () => {
    const result = await handler.execute(new CreateOrganisationCommand({ name: 'Acme Corp' }));
    expect(result.getProps().name).toBe('Acme Corp');
    expect(result.getProps().slug).toBe('acme-corp');
  });

  it('creates org with explicit slug', async () => {
    const result = await handler.execute(new CreateOrganisationCommand({ name: 'Test', slug: 'custom-slug' }));
    expect(result.getProps().slug).toBe('custom-slug');
  });

  it('throws on duplicate slug', async () => {
    await handler.execute(new CreateOrganisationCommand({ name: 'First' }));
    await expect(handler.execute(new CreateOrganisationCommand({ name: 'First' }))).rejects.toThrow();
  });

  it('handles special characters in name', async () => {
    const result = await handler.execute(new CreateOrganisationCommand({ name: 'Hello & World!' }));
    expect(result.getProps().slug).toBe('hello-and-world');
  });

  it('rejects name that produces empty slug', async () => {
    await expect(handler.execute(new CreateOrganisationCommand({ name: '@#$%' }))).rejects.toThrow();
  });
});
