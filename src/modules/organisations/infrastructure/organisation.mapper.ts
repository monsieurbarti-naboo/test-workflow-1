import { Organisation } from '../domain/organisation';
import { OrganisationDocument } from './organisation.schema';

export class OrganisationMapper {
  static toDomain(doc: OrganisationDocument): Organisation {
    return Organisation.create(
      { name: doc.name, slug: doc.slug },
      doc._id,
      doc.createdAt,
      doc.updatedAt,
    );
  }

  static toPersistence(entity: Organisation): Record<string, unknown> {
    const props = entity.getProps();
    return {
      _id: props.id,
      name: props.name,
      slug: props.slug,
    };
  }
}
