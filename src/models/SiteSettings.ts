import mongoose, { Schema, Document } from 'mongoose';

export interface ISiteSettingsDocument extends Document {
  siteName: string;
  tagline?: string;
  description?: string;
  logoUrl?: string;
  faviconUrl?: string;
  socialLinks?: {
    instagram?: string;
    twitter?: string;
    facebook?: string;
    pinterest?: string;
  };
  contactEmail?: string;
  defaultSEO?: {
    seoTitle?: string;
    metaDescription?: string;
    ogImage?: string;
  };
  featuredArticles: mongoose.Types.ObjectId[];
  analyticsId?: string;
  footerText?: string;
  updatedAt: Date;
}

const SiteSettingsSchema = new Schema<ISiteSettingsDocument>(
  {
    siteName: {
      type: String,
      required: true,
      default: 'The Palate Journal',
    },
    tagline: String,
    description: String,
    logoUrl: String,
    faviconUrl: String,
    socialLinks: {
      instagram: String,
      twitter: String,
      facebook: String,
      pinterest: String,
    },
    contactEmail: String,
    defaultSEO: {
      seoTitle: String,
      metaDescription: String,
      ogImage: String,
    },
    featuredArticles: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Article',
      },
    ],
    analyticsId: String,
    footerText: String,
  },
  { timestamps: true }
);

const SiteSettings =
  mongoose.models.SiteSettings ||
  mongoose.model<ISiteSettingsDocument>('SiteSettings', SiteSettingsSchema);

export default SiteSettings;
