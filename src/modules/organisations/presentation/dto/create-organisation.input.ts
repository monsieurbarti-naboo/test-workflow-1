import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class CreateOrganisationInput {
  @Field()
  name!: string;

  @Field({ nullable: true })
  slug?: string;
}
