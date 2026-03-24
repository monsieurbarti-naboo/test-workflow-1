import { ICommand, ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { Organisation } from '../../../domain/organisation';
import { OrganisationRepository, ORGANISATION_REPOSITORY } from '../../../domain/organisation.repository';
import { OrganisationNotFoundError } from '../../../domain/organisation.errors';

export class UpdateOrganisationCommand implements ICommand {
  constructor(public readonly params: { id: string; input: { name?: string; slug?: string } }) {}
}

@CommandHandler(UpdateOrganisationCommand)
export class UpdateOrganisationHandler implements ICommandHandler<UpdateOrganisationCommand, Organisation> {
  constructor(
    @Inject(ORGANISATION_REPOSITORY) private readonly repo: OrganisationRepository,
  ) {}

  async execute(command: UpdateOrganisationCommand): Promise<Organisation> {
    const { id, input } = command.params;
    const org = await this.repo.findOneById(id);
    if (!org) throw new OrganisationNotFoundError(id);

    if (input.name !== undefined) org.updateName(input.name);
    if (input.slug !== undefined) org.updateSlug(input.slug);

    await this.repo.save(org);
    return org;
  }
}
