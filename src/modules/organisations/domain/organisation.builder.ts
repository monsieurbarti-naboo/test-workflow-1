import { v4 as uuidv4 } from 'uuid';
import { Organisation } from './organisation';

export class OrganisationBuilder {
  private props = { name: 'Test Organisation', slug: 'test-organisation' };
  private id = uuidv4();
  private createdAt = new Date();
  private updatedAt = new Date();

  static create(): OrganisationBuilder {
    return new OrganisationBuilder();
  }

  withName(name: string): this {
    this.props.name = name;
    return this;
  }

  withSlug(slug: string): this {
    this.props.slug = slug;
    return this;
  }

  withId(id: string): this {
    this.id = id;
    return this;
  }

  build(): Organisation {
    return Organisation.create(this.props, this.id, this.createdAt, this.updatedAt);
  }
}
