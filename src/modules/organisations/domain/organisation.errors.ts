import { ExceptionBase } from '@shared/domain/exceptions/exception.base';

export class OrganisationNotFoundError extends ExceptionBase {
  readonly code = 'ORGANISATION.NOT_FOUND';
  constructor(id: string) {
    super(`Organisation "${id}" not found`);
  }
}

export class OrganisationAlreadyExistsError extends ExceptionBase {
  readonly code = 'ORGANISATION.ALREADY_EXISTS';
  constructor(slug: string) {
    super(`Organisation with slug "${slug}" already exists`);
  }
}
