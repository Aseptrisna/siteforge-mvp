import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { User } from './user.schema';

export type SiteDocument = HydratedDocument<Site>;

@Schema({ _id: false })
export class Seo {
  @Prop()
  title: string;

  @Prop()
  description: string;
}
export const SeoSchema = SchemaFactory.createForClass(Seo);

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export class Site {
  id: string; // Virtual property

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  slug: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  owner: Types.ObjectId | string | User; // Change type here

  @Prop({ default: false })
  isPublished: boolean;

  @Prop({ default: null })
  publishedUrl: string;

  @Prop({ type: SeoSchema })
  seo: Seo;
}

export const SiteSchema = SchemaFactory.createForClass(Site);

SiteSchema.virtual('id').get(function() {
  return this._id.toHexString();
});

SiteSchema.index({ slug: 1 }, { unique: true });
SiteSchema.index({ owner: 1 });
