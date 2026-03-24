import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType('Organisation')
export class OrganisationOutput {
  @Field(() => ID)
  id!: string;

  @Field()
  name!: string;

  @Field()
  slug!: string;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;
}
