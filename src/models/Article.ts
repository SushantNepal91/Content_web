import mongoose, { Schema, Document } from 'mongoose';

export interface IArticleDocument extends Document {
  title: string;
  subtitle?: string;
  slug: string;
  type: string;
  status: string;
  featuredImage?: string;
  featuredImageAlt?: string;
  featuredImageCaption?: string;
  featuredImageOverlayName?: string;
  featuredImageOverlayLocation?: string;
  excerpt?: string;
  content: object[];
  author: mongoose.Types.ObjectId;
  category: mongoose.Types.ObjectId;
  tags: mongoose.Types.ObjectId[];
  seo?: object;
  hotelDetails?: object;
  restaurantDetails?: object;
  isFeatured: boolean;
  featuredOrder?: number;
  viewCount: number;
  readingTime: number;
  publishedAt?: Date;
  scheduledAt?: Date;
  reviewNotes?: string;
  reviewedBy?: mongoose.Types.ObjectId;
  relatedArticles: mongoose.Types.ObjectId[];
  revisions: object[];
  comments?: {
    name?: string;
    email?: string;
    user?: mongoose.Types.ObjectId;
    content?: string;
    rating?: number;
    createdAt?: Date;
  }[];
  reactions?: { likes: number; loves: number; useful: number };
  location?: { lat: number; lng: number; label?: string };
  placeDetails?: any;
  createdAt: Date;
  updatedAt: Date;
}

const ContentBlockSchema = new Schema(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      enum: ['text', 'image', 'gallery', 'instagram', 'video', 'quote', 'info_card', 'divider'],
      required: true,
    },
    // Text block fields
    content: String,
    level: Number,
    // Image block fields
    imageUrl: String,
    imageAlt: String,
    imageCaption: String,
    imageOverlayName: String,
    imageOverlayLocation: String,
    imageSize: { type: String, enum: ['full', 'normal', 'small'] },
    // Gallery block fields
    images: [
      {
        url: String,
        alt: String,
        caption: String,
      },
    ],
    galleryStyle: { type: String, enum: ['grid', 'masonry'] },
    // Instagram block fields
    instagramUrl: String,
    instagramType: { type: String, enum: ['post', 'reel', 'video'] },
    // Video block fields
    videoUrl: String,
    videoType: { type: String, enum: ['youtube', 'vimeo', 'direct'] },
    videoTitle: String,
    // Quote block fields
    quote: String,
    attribution: String,
    // Info card block fields
    infoData: {
      name: String,
      location: String,
      city: String,
      country: String,
      priceRange: String,
      cuisine: String,
      rating: Number,
      openingHours: String,
      website: String,
      reservationLink: String,
      googleMapsLink: String,
      phone: String,
      type: { type: String, enum: ['hotel', 'restaurant', 'cafe'] },
    },
  },
  { _id: false }
);

const SEOSchema = new Schema(
  {
    seoTitle: { type: String, maxlength: 70 },
    metaDescription: { type: String, maxlength: 160 },
    keywords: [String],
    canonicalUrl: String,
    ogTitle: String,
    ogDescription: String,
    ogImage: String,
    twitterCard: { type: String, enum: ['summary', 'summary_large_image'] },
    noIndex: { type: Boolean, default: false },
  },
  { _id: false }
);

const HotelDetailsSchema = new Schema(
  {
    hotelName: String,
    location: String,
    city: String,
    country: String,
    category: String,
    priceRange: String,
    rating: { type: Number, min: 0, max: 10 },
    visitDate: String,
    hotelWebsite: String,
    bookingLink: String,
    googleMapsLink: String,
    facilities: [String],
    roomType: String,
    diningExperience: String,
    serviceExperience: String,
    locationExperience: String,
    overallExperience: String,
    finalVerdict: String,
  },
  { _id: false }
);

const RestaurantDetailsSchema = new Schema(
  {
    restaurantName: String,
    cuisine: String,
    location: String,
    city: String,
    country: String,
    priceRange: String,
    restaurantWebsite: String,
    reservationLink: String,
    googleMapsLink: String,
    instagram: String,
    visitDate: String,
    foodExperience: String,
    service: String,
    ambience: String,
    value: String,
    signatureDishes: [String],
    finalVerdict: String,
  },
  { _id: false }
);

const RevisionSchema = new Schema(
  {
    content: [ContentBlockSchema],
    editedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    editedAt: { type: Date, default: Date.now },
    note: String,
  },
  { _id: true }
);

const ArticleSchema = new Schema<IArticleDocument>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    subtitle: {
      type: String,
      maxlength: [300, 'Subtitle cannot exceed 300 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['hotel', 'restaurant', 'cafe', 'story', 'food', 'travel', 'editorial'],
      required: true,
      default: 'story',
    },
    status: {
      type: String,
      enum: [
        'draft',
        'in_review',
        'changes_requested',
        'approved',
        'scheduled',
        'published',
        'archived',
      ],
      default: 'draft',
    },
    featuredImage: String,
    featuredImageAlt: String,
    featuredImageCaption: String,
    featuredImageOverlayName: String,
    featuredImageOverlayLocation: String,
    excerpt: {
      type: String,
      maxlength: [500, 'Excerpt cannot exceed 500 characters'],
    },
    content: [ContentBlockSchema],
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    tags: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Tag',
      },
    ],
    seo: SEOSchema,
    hotelDetails: HotelDetailsSchema,
    restaurantDetails: RestaurantDetailsSchema,
    isFeatured: {
      type: Boolean,
      default: false,
    },
    featuredOrder: Number,
    viewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    readingTime: {
      type: Number,
      default: 1,
      min: 1,
    },
    publishedAt: Date,
    scheduledAt: Date,
    reviewNotes: String,
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    relatedArticles: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Article',
      },
    ],
    revisions: [RevisionSchema],
    comments: [
      {
        name: String,
        email: String,
        user: { type: Schema.Types.ObjectId, ref: 'User' },
        content: String,
        rating: { type: Number, min: 0, max: 10 },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    reactions: {
      likes: { type: Number, default: 0 },
      loves: { type: Number, default: 0 },
      useful: { type: Number, default: 0 },
    },
    location: {
      lat: Number,
      lng: Number,
      label: String,
    },
    placeDetails: Schema.Types.Mixed,
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
ArticleSchema.index({ slug: 1 }, { unique: true });
ArticleSchema.index({ status: 1 });
ArticleSchema.index({ publishedAt: -1 });
ArticleSchema.index({ category: 1 });
ArticleSchema.index({ tags: 1 });
ArticleSchema.index({ author: 1 });
ArticleSchema.index({ isFeatured: 1, featuredOrder: 1 });
ArticleSchema.index({ viewCount: -1 });
ArticleSchema.index({ type: 1, status: 1 });
ArticleSchema.index({ status: 1, publishedAt: -1 });
ArticleSchema.index(
  { title: 'text', excerpt: 'text', 'hotelDetails.hotelName': 'text', 'restaurantDetails.restaurantName': 'text' },
  { weights: { title: 10, excerpt: 5 } }
);

const Article =
  mongoose.models.Article ||
  mongoose.model<IArticleDocument>('Article', ArticleSchema);

export default Article;
