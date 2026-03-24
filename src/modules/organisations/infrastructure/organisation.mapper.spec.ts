import { OrganisationMapper } from './organisation.mapper';
import { OrganisationBuilder } from '../domain/organisation.builder';
import { OrganisationDocument } from './organisation.schema';

describe('OrganisationMapper', () => {
  it('toDomain maps document fields to entity', () => {
    const doc = {
      _id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'Acme',
      slug: 'acme',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-06-01'),
    } as OrganisationDocument;

    const entity = OrganisationMapper.toDomain(doc);
    expect(entity.id).toBe('550e8400-e29b-41d4-a716-446655440000');
    expect(entity.getProps().name).toBe('Acme');
    expect(entity.getProps().slug).toBe('acme');
  });

  it('toPersistence maps entity fields to document shape', () => {
    const entity = OrganisationBuilder.create()
      .withId('test-id')
      .withName('Test Corp')
      .withSlug('test-corp')
      .build();

    const doc = OrganisationMapper.toPersistence(entity);
    expect(doc._id).toBe('test-id');
    expect(doc.name).toBe('Test Corp');
    expect(doc.slug).toBe('test-corp');
  });
});
