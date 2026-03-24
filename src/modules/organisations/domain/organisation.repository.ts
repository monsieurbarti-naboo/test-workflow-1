import { Repository } from '@shared/domain/repository.interface';
import { Organisation } from './organisation';

export interface OrganisationRepository extends Repository<Organisation> {
  findBySlug(slug: string): Promise<Organisation | null>;
}

export const ORGANISATION_REPOSITORY = Symbol('OrganisationRepository');
