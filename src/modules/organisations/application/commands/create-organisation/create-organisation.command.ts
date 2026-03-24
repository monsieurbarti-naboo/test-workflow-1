import { ICommand, ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import slugify from 'slugify';
import { Organisation } from '../../../domain/organisation';
import { OrganisationRepository, ORGANISATION_REPOSITORY } from '../../../domain/organisation.repository';

export class CreateOrganisationCommand implements ICommand {
  constructor(public readonly input: { name: string; slug?: string }) {}
}

@CommandHandler(CreateOrganisationCommand)
export class CreateOrganisationHandler implements ICommandHandler<CreateOrganisationCommand, Organisation> {
  constructor(
    @Inject(ORGANISATION_REPOSITORY) private readonly repo: OrganisationRepository,
  ) {}

  async execute(command: CreateOrganisationCommand): Promise<Organisation> {
    const { name, slug: explicitSlug } = command.input;

    const slug = explicitSlug ?? this.generateSlug(name);
    if (!slug) {
      throw new Error(`Cannot generate a valid slug from name: "${name}"`);
    }

    const org = Organisation.create({ name, slug });
    await this.repo.insert(org);
    return org;
  }

  private generateSlug(name: string): string {
    if (!/[a-zA-Z0-9]/.test(name)) {
      return '';
    }
    const raw = slugify(name, { lower: true, strict: true, trim: true });
    return raw.replace(/-{2,}/g, '-').replace(/^-|-$/g, '');
  }
}
