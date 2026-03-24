import { InMemoryOrganisationRepository } from './in-memory-organisation.repository';
import { OrganisationBuilder } from '../domain/organisation.builder';
import { OrganisationAlreadyExistsError, OrganisationNotFoundError } from '../domain/organisation.errors';

describe('InMemoryOrganisationRepository', () => {
  let repo: InMemoryOrganisationRepository;

  beforeEach(() => { repo = new InMemoryOrganisationRepository(); });

  it('insert + findOneById round-trips correctly', async () => {
    const org = OrganisationBuilder.create().build();
    await repo.insert(org);
    const found = await repo.findOneById(org.id);
    expect(found).not.toBeNull();
    expect(found!.id).toBe(org.id);
    expect(found!.getProps().name).toBe(org.getProps().name);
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

  it('insert duplicate slug throws OrganisationAlreadyExistsError', async () => {
    const org1 = OrganisationBuilder.create().withSlug('same').withId('id-1').build();
    const org2 = OrganisationBuilder.create().withSlug('same').withId('id-2').build();
    await repo.insert(org1);
    await expect(repo.insert(org2)).rejects.toThrow(OrganisationAlreadyExistsError);
  });

  it('save with duplicate slug throws OrganisationAlreadyExistsError', async () => {
    const org1 = OrganisationBuilder.create().withSlug('taken').withId('id-1').build();
    const org2 = OrganisationBuilder.create().withSlug('other').withId('id-2').build();
    await repo.insert(org1);
    await repo.insert(org2);
    org2.updateSlug('taken');
    await expect(repo.save(org2)).rejects.toThrow(OrganisationAlreadyExistsError);
  });

  it('findAll returns all entities', async () => {
    const org1 = OrganisationBuilder.create().withSlug('one').withId('id-1').build();
    const org2 = OrganisationBuilder.create().withSlug('two').withId('id-2').build();
    await repo.insert(org1);
    await repo.insert(org2);
    const all = await repo.findAll();
    expect(all).toHaveLength(2);
  });
});
