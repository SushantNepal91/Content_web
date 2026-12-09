import mongoose, { Schema, Document } from 'mongoose';

export interface ICategoryDocument extends Document {
  name: string;
  slug: string;
  description?: string;
  image?: string;
  color?: string;
  articleCount: number;
  seo?: {
    seoTitle?: string;
    metaDescription?: string;
    ogImage?: string;
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategoryDocument>(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    image: String,
    color: {
      type: String,
      default: '#C9A84C',
    },
    articleCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    seo: {
      seoTitle: String,
      metaDescription: String,
      ogImage: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
CategorySchema.index({ slug: 1 }, { unique: true });
CategorySchema.index({ isActive: 1 });
CategorySchema.index({ name: 'text' });

const Category =
  mongoose.models.Category ||
  mongoose.model<ICategoryDocument>('Category', CategorySchema);

export default Category;
