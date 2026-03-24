import {
  Paginated,
  PaginatedQueryParams,
} from '@shared/domain/repository.interface';
import { OrganisationAlreadyExistsError, OrganisationNotFoundError } from '../domain/organisation.errors';
import { Organisation } from '../domain/organisation';
import { OrganisationRepository } from '../domain/organisation.repository';

export class InMemoryOrganisationRepository implements OrganisationRepository {
  private readonly store = new Map<string, Organisation>();

  async insert(entity: Organisation | Organisation[]): Promise<void> {
    const entities = Array.isArray(entity) ? entity : [entity];
    for (const org of entities) {
      const slug = org.getProps().slug;
      const slugExists = [...this.store.values()].some(
        (stored) => stored.getProps().slug === slug,
      );
      if (slugExists) {
        throw new OrganisationAlreadyExistsError(slug);
      }
      this.store.set(org.id, org);
    }
  }

  async save(entity: Organisation): Promise<void> {
    if (!this.store.has(entity.id)) {
      throw new OrganisationNotFoundError(entity.id);
    }
    const slug = entity.getProps().slug;
    const slugConflict = [...this.store.values()].some(
      (stored) => stored.getProps().slug === slug && stored.id !== entity.id,
    );
    if (slugConflict) {
      throw new OrganisationAlreadyExistsError(slug);
    }
    this.store.set(entity.id, entity);
  }

  async findOneById(id: string): Promise<Organisation | null> {
    return this.store.get(id) ?? null;
  }

  async findAll(): Promise<Organisation[]> {
    return [...this.store.values()];
  }

  async findAllPaginated(params: PaginatedQueryParams): Promise<Paginated<Organisation>> {
    const all = [...this.store.values()];
    const data = all.slice(params.offset, params.offset + params.limit);
    return {
      data,
      count: all.length,
      limit: params.limit,
      offset: params.offset,
    };
  }

  async delete(entity: Organisation): Promise<boolean> {
    return this.store.delete(entity.id);
  }

  async transaction<T>(handler: () => Promise<T>): Promise<T> {
    return handler();
  }

  async findBySlug(slug: string): Promise<Organisation | null> {
    for (const org of this.store.values()) {
      if (org.getProps().slug === slug) {
        return org;
      }
    }
    return null;
  }
}
