import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Site } from './site.schema';

export type PageDocument = HydratedDocument<Page>;

// SectionProps is not a full schema, just a type for props
@Schema({ _id: false })
export class SectionProps {
  [key: string]: any;
}
export const SectionPropsSchema = SchemaFactory.createForClass(SectionProps);

@Schema({ _id: true }) // Sections should have their own ID within the array
export class Section {
  @Prop({ required: true })
  type: string;

  @Prop({ type: Object })
  props: Record<string, any>;
}
export const SectionSchema = SchemaFactory.createForClass(Section);


@Schema({ 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export class Page {
  id: string; // Virtual property

  @Prop({ type: Types.ObjectId, ref: 'Site', required: true })
  site: Types.ObjectId | string | Site; // Change type here to reflect ObjectId or string before population

  @Prop({ required: true, default: '/' })
  path: string;

  @Prop({ type: [SectionSchema], default: [] })
  sections: Section[];
}

export const PageSchema = SchemaFactory.createForClass(Page);

PageSchema.virtual('id').get(function() {
  return this._id.toHexString();
});

PageSchema.index({ site: 1, path: 1 }, { unique: true });
