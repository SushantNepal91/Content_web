import mongoose, { Schema, Document } from 'mongoose';

export interface ITagDocument extends Document {
  name: string;
  slug: string;
  articleCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const TagSchema = new Schema<ITagDocument>(
  {
    name: {
      type: String,
      required: [true, 'Tag name is required'],
      trim: true,
      maxlength: [60, 'Tag name cannot exceed 60 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    articleCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

TagSchema.index({ slug: 1 }, { unique: true });
TagSchema.index({ name: 'text' });
TagSchema.index({ articleCount: -1 });

const Tag =
  mongoose.models.Tag || mongoose.model<ITagDocument>('Tag', TagSchema);

export default Tag;
