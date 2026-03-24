import { TenantId } from './tenant-id';

describe('TenantId', () => {
  it('creates from valid UUID', () => {
    const id = TenantId.create('550e8400-e29b-41d4-a716-446655440000');
    expect(id.value).toBe('550e8400-e29b-41d4-a716-446655440000');
  });

  it('rejects empty string', () => {
    expect(() => TenantId.create('')).toThrow();
  });

  it('rejects non-UUID format', () => {
    expect(() => TenantId.create('not-a-uuid')).toThrow();
  });

  it('equality by value', () => {
    const a = TenantId.create('550e8400-e29b-41d4-a716-446655440000');
    const b = TenantId.create('550e8400-e29b-41d4-a716-446655440000');
    expect(a.equals(b)).toBe(true);
  });
});
