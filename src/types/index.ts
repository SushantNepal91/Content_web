// ============================================================
// CORE TYPES FOR THE PALATE JOURNAL
// ============================================================

export type UserRole = 'super_admin' | 'admin' | 'reader';

export type ArticleStatus =
  | 'draft'
  | 'in_review'
  | 'changes_requested'
  | 'approved'
  | 'scheduled'
  | 'published'
  | 'archived';

export type ArticleType = 'hotel' | 'restaurant' | 'cafe' | 'story' | 'food' | 'travel' | 'editorial';

export type ContentBlockType =
  | 'text'
  | 'image'
  | 'gallery'
  | 'instagram'
  | 'video'
  | 'quote'
  | 'info_card'
  | 'divider';

// ============================================================
// USER TYPES
// ============================================================

export interface IUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  bio?: string;
  website?: string;
  socialLinks?: {
    instagram?: string;
    twitter?: string;
    facebook?: string;
    linkedin?: string;
  };
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================
// ARTICLE TYPES
// ============================================================

export interface ContentBlock {
  id: string;
  type: ContentBlockType;
  // Text block
  content?: string;
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  // Image block
  imageUrl?: string;
  imageAlt?: string;
  imageCaption?: string;
  imageOverlayName?: string;
  imageOverlayLocation?: string;
  imageSize?: 'full' | 'normal' | 'small';
  // Gallery block
  images?: GalleryImage[];
  galleryStyle?: 'grid' | 'masonry';
  // Instagram block
  instagramUrl?: string;
  instagramType?: 'post' | 'reel' | 'video';
  // Video block
  videoUrl?: string;
  videoType?: 'youtube' | 'vimeo' | 'direct';
  videoTitle?: string;
  // Quote block
  quote?: string;
  attribution?: string;
  // Info card block
  infoData?: InfoCardData;
}

export interface GalleryImage {
  url: string;
  alt: string;
  caption?: string;
}

export interface InfoCardData {
  name?: string;
  location?: string;
  city?: string;
  country?: string;
  priceRange?: string;
  cuisine?: string;
  rating?: number;
  openingHours?: string;
  website?: string;
  reservationLink?: string;
  googleMapsLink?: string;
  phone?: string;
  type?: 'hotel' | 'restaurant' | 'cafe';
}

export interface HotelDetails {
  hotelName: string;
  location: string;
  city: string;
  country: string;
  category: string;
  priceRange: string;
  rating: number;
  visitDate?: string;
  hotelWebsite?: string;
  bookingLink?: string;
  googleMapsLink?: string;
  facilities?: string[];
  roomType?: string;
  diningExperience?: string;
  serviceExperience?: string;
  locationExperience?: string;
  overallExperience?: string;
  finalVerdict?: string;
}

export interface RestaurantDetails {
  restaurantName: string;
  cuisine: string;
  location: string;
  city: string;
  country: string;
  priceRange: string;
  restaurantWebsite?: string;
  reservationLink?: string;
  googleMapsLink?: string;
  instagram?: string;
  visitDate?: string;
  foodExperience?: string;
  service?: string;
  ambience?: string;
  value?: string;
  signatureDishes?: string[];
  finalVerdict?: string;
}

export interface SEOMeta {
  seoTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  twitterCard?: 'summary' | 'summary_large_image';
  noIndex?: boolean;
}

export interface IArticle {
  _id: string;
  title: string;
  subtitle?: string;
  slug: string;
  type: ArticleType;
  status: ArticleStatus;
  featuredImage?: string;
  featuredImageAlt?: string;
  featuredImageCaption?: string;
  featuredImageOverlayName?: string;
  featuredImageOverlayLocation?: string;
  excerpt?: string;
  content: ContentBlock[];
  author: IUser | string;
  category: ICategory | string;
  tags: (ITag | string)[];
  seo?: SEOMeta;
  hotelDetails?: HotelDetails;
  restaurantDetails?: RestaurantDetails;
  isFeatured: boolean;
  featuredOrder?: number;
  viewCount: number;
  readingTime: number;
  publishedAt?: Date;
  scheduledAt?: Date;
  reviewNotes?: string;
  reviewedBy?: IUser | string;
  relatedArticles?: (IArticle | string)[];
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================
// CATEGORY & TAG TYPES
// ============================================================

export interface ICategory {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  color?: string;
  articleCount: number;
  seo?: SEOMeta;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITag {
  _id: string;
  name: string;
  slug: string;
  articleCount: number;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================
// MEDIA TYPES
// ============================================================

export interface IMedia {
  _id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
  mediumUrl?: string;
  width?: number;
  height?: number;
  alt?: string;
  caption?: string;
  uploadedBy: IUser | string;
  usedIn?: string[];
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================
// ANALYTICS & SETTINGS TYPES
// ============================================================

export interface ISiteSettings {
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
  defaultSEO?: SEOMeta;
  featuredArticles?: string[];
  analyticsId?: string;
  footerText?: string;
}

export interface INewsletterSubscriber {
  _id: string;
  email: string;
  isActive: boolean;
  subscribedAt: Date;
}

export interface IAuditLog {
  _id: string;
  user: IUser | string;
  action: string;
  target: string;
  targetId?: string;
  details?: string;
  ipAddress?: string;
  createdAt: Date;
}

// ============================================================
// API RESPONSE TYPES
// ============================================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  pagination?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// ============================================================
// AUTH TYPES
// ============================================================

export interface AuthTokenPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat: number;
  exp: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthState {
  user: IUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// ============================================================
// ARTICLE REVIEW TYPES
// ============================================================

export interface IArticleReview {
  _id: string;
  article: IArticle | string;
  reviewer: IUser | string;
  action: 'submitted' | 'approved' | 'rejected' | 'changes_requested' | 'published';
  notes?: string;
  createdAt: Date;
}
