import { DeleteOrganisationCommand, DeleteOrganisationHandler } from './delete-organisation.command';
import { InMemoryOrganisationRepository } from '../../../infrastructure/in-memory-organisation.repository';
import { OrganisationBuilder } from '../../../domain/organisation.builder';
import { OrganisationNotFoundError } from '../../../domain/organisation.errors';

describe('DeleteOrganisationHandler', () => {
  let handler: DeleteOrganisationHandler;
  let repo: InMemoryOrganisationRepository;

  beforeEach(() => {
    repo = new InMemoryOrganisationRepository();
    handler = new DeleteOrganisationHandler(repo);
  });

  it('deletes existing org', async () => {
    const org = OrganisationBuilder.create().build();
    await repo.insert(org);
    const result = await handler.execute(new DeleteOrganisationCommand(org.id));
    expect(result).toBe(true);
    const found = await repo.findOneById(org.id);
    expect(found).toBeNull();
  });

  it('throws OrganisationNotFoundError for non-existent id', async () => {
    await expect(handler.execute(new DeleteOrganisationCommand('non-existent'))).rejects.toThrow(OrganisationNotFoundError);
  });
});
