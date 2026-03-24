import { z } from 'zod';
import { Entity } from './entity.base';

const TestPropsSchema = z.object({
  name: z.string().min(1, 'Name is required'),
});
type TestProps = z.infer<typeof TestPropsSchema>;

class TestEntity extends Entity<TestProps> {
  static readonly schema = TestPropsSchema;

  static createNew(props: TestProps): TestEntity {
    const validated = TestPropsSchema.parse(props);
    return new TestEntity(validated);
  }

  static create(props: TestProps, id: string, createdAt: Date, updatedAt: Date): TestEntity {
    const validated = TestPropsSchema.parse(props);
    return new TestEntity(validated, id, createdAt, updatedAt);
  }
}

describe('Entity', () => {
  it('should create a new entity with id and timestamps via createNew', () => {
    const entity = TestEntity.createNew({ name: 'test' });
    expect(entity.id).toBeDefined();
    expect(entity.createdAt).toBeInstanceOf(Date);
    expect(entity.updatedAt).toBeInstanceOf(Date);
  });

  it('should reconstitute an entity via create', () => {
    const id = 'existing-id';
    const createdAt = new Date('2024-01-01');
    const updatedAt = new Date('2024-06-01');
    const entity = TestEntity.create({ name: 'test' }, id, createdAt, updatedAt);
    expect(entity.id).toBe(id);
    expect(entity.createdAt).toEqual(createdAt);
    expect(entity.updatedAt).toEqual(updatedAt);
  });

  it('should return frozen props via getProps()', () => {
    const entity = TestEntity.createNew({ name: 'test' });
    const props = entity.getProps();
    expect(props.name).toBe('test');
    expect(Object.isFrozen(props)).toBe(true);
  });

  it('should compare equality by id', () => {
    const entity1 = TestEntity.createNew({ name: 'a' });
    const entity2 = TestEntity.createNew({ name: 'b' });
    expect(entity1.equals(entity1)).toBe(true);
    expect(entity1.equals(entity2)).toBe(false);
  });

  it('should throw ZodError on invalid props', () => {
    expect(() => TestEntity.createNew({ name: '' })).toThrow();
  });
});
