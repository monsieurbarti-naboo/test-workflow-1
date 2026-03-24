import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { randomUUID } from 'crypto';

@Schema({ _id: false, timestamps: true, collection: 'organisations' })
export class OrganisationDocument {
  @Prop({ type: String, default: () => randomUUID() })
  _id!: string;

  @Prop({ required: true, maxlength: 100 })
  name!: string;

  @Prop({ required: true, unique: true, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ })
  slug!: string;

  createdAt!: Date;
  updatedAt!: Date;
}

export type OrganisationDoc = HydratedDocument<OrganisationDocument>;
export const OrganisationSchema = SchemaFactory.createForClass(OrganisationDocument);
