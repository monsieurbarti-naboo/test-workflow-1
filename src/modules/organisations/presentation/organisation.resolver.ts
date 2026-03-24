import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { GraphQLError } from 'graphql';
import { ExceptionBase } from '@shared/domain/exceptions/exception.base';
import { OrganisationOutput } from './dto/organisation.output';
import { CreateOrganisationInput } from './dto/create-organisation.input';
import { UpdateOrganisationInput } from './dto/update-organisation.input';
import { CreateOrganisationCommand } from '../application/commands/create-organisation/create-organisation.command';
import { UpdateOrganisationCommand } from '../application/commands/update-organisation/update-organisation.command';
import { DeleteOrganisationCommand } from '../application/commands/delete-organisation/delete-organisation.command';
import { GetOrganisationQuery } from '../application/queries/get-organisation/get-organisation.query';
import { ListOrganisationsQuery } from '../application/queries/list-organisations/list-organisations.query';

@Resolver(() => OrganisationOutput)
export class OrganisationResolver {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Mutation(() => OrganisationOutput)
  async createOrganisation(
    @Args('input') input: CreateOrganisationInput,
  ): Promise<OrganisationOutput> {
    try {
      const org = await this.commandBus.execute(new CreateOrganisationCommand(input));
      return this.toOutput(org);
    } catch (error) {
      this.handleError(error);
    }
  }

  @Mutation(() => OrganisationOutput)
  async updateOrganisation(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdateOrganisationInput,
  ): Promise<OrganisationOutput> {
    try {
      const org = await this.commandBus.execute(new UpdateOrganisationCommand({ id, input }));
      return this.toOutput(org);
    } catch (error) {
      this.handleError(error);
    }
  }

  @Mutation(() => Boolean)
  async deleteOrganisation(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<boolean> {
    try {
      return await this.commandBus.execute(new DeleteOrganisationCommand(id));
    } catch (error) {
      this.handleError(error);
    }
  }

  @Query(() => OrganisationOutput, { name: 'organisation' })
  async getOrganisation(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<OrganisationOutput> {
    try {
      const doc = await this.queryBus.execute(new GetOrganisationQuery(id));
      return this.docToOutput(doc);
    } catch (error) {
      this.handleError(error);
    }
  }

  @Query(() => [OrganisationOutput], { name: 'organisations' })
  async listOrganisations(): Promise<OrganisationOutput[]> {
    try {
      const docs = await this.queryBus.execute(new ListOrganisationsQuery());
      return docs.map((doc: any) => this.docToOutput(doc));
    } catch (error) {
      this.handleError(error);
    }
  }

  private toOutput(org: any): OrganisationOutput {
    const props = org.getProps();
    return {
      id: props.id,
      name: props.name,
      slug: props.slug,
      createdAt: props.createdAt,
      updatedAt: props.updatedAt,
    };
  }

  private docToOutput(doc: any): OrganisationOutput {
    return {
      id: doc._id,
      name: doc.name,
      slug: doc.slug,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    };
  }

  private handleError(error: unknown): never {
    if (error instanceof ExceptionBase) {
      throw new GraphQLError(error.message, { extensions: { code: error.code } });
    }
    if (error instanceof Error) {
      throw new GraphQLError(error.message, { extensions: { code: 'VALIDATION_ERROR' } });
    }
    throw error;
  }
}
