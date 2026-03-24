import { Organisation } from './organisation';

describe('Organisation', () => {
  it('creates with valid props', () => {
    const org = Organisation.create({ name: 'Acme Corp', slug: 'acme-corp' });
    expect(org.getProps().name).toBe('Acme Corp');
    expect(org.getProps().slug).toBe('acme-corp');
    expect(org.id).toBeDefined();
    expect(org.createdAt).toBeDefined();
  });

  it('rejects empty name', () => {
    expect(() => Organisation.create({ name: '', slug: 'test' })).toThrow();
  });

  it('rejects name > 100 chars', () => {
    expect(() => Organisation.create({ name: 'a'.repeat(101), slug: 'test' })).toThrow();
  });

  it('rejects whitespace-only name', () => {
    expect(() => Organisation.create({ name: '   ', slug: 'test' })).toThrow();
  });

  it('rejects invalid slug format', () => {
    expect(() => Organisation.create({ name: 'Test', slug: '--bad--' })).toThrow();
    expect(() => Organisation.create({ name: 'Test', slug: 'UPPER' })).toThrow();
  });

  it('accepts valid slug format', () => {
    const org = Organisation.create({ name: 'Test', slug: 'valid-slug-123' });
    expect(org.getProps().slug).toBe('valid-slug-123');
  });

  it('updates name without changing slug', () => {
    const org = Organisation.create({ name: 'Old', slug: 'old' });
    org.updateName('New Name');
    expect(org.getProps().name).toBe('New Name');
    expect(org.getProps().slug).toBe('old');
  });

  it('updates slug directly', () => {
    const org = Organisation.create({ name: 'Test', slug: 'old' });
    org.updateSlug('new-slug');
    expect(org.getProps().slug).toBe('new-slug');
  });

  it('updates updatedAt on name mutation', async () => {
    const org = Organisation.create({ name: 'Test', slug: 'test' });
    const before = org.updatedAt;
    await new Promise((r) => setTimeout(r, 5));
    org.updateName('New Name');
    expect(org.updatedAt.getTime()).toBeGreaterThan(before.getTime());
  });

  it('updates updatedAt on slug mutation', async () => {
    const org = Organisation.create({ name: 'Test', slug: 'test' });
    const before = org.updatedAt;
    await new Promise((r) => setTimeout(r, 5));
    org.updateSlug('new-slug');
    expect(org.updatedAt.getTime()).toBeGreaterThan(before.getTime());
  });
});
