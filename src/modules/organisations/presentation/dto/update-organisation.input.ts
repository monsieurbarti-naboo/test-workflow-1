import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class UpdateOrganisationInput {
  @Field({ nullable: true })
  name?: string;

  @Field({ nullable: true })
  slug?: string;
}
