import { ICommand, ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { OrganisationRepository, ORGANISATION_REPOSITORY } from '../../../domain/organisation.repository';
import { OrganisationNotFoundError } from '../../../domain/organisation.errors';

export class DeleteOrganisationCommand implements ICommand {
  constructor(public readonly id: string) {}
}

@CommandHandler(DeleteOrganisationCommand)
export class DeleteOrganisationHandler implements ICommandHandler<DeleteOrganisationCommand, boolean> {
  constructor(
    @Inject(ORGANISATION_REPOSITORY) private readonly repo: OrganisationRepository,
  ) {}

  async execute(command: DeleteOrganisationCommand): Promise<boolean> {
    const org = await this.repo.findOneById(command.id);
    if (!org) throw new OrganisationNotFoundError(command.id);
    await this.repo.delete(org);
    return true;
  }
}
