import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { format } from 'date-fns';
import { Clock, MapPin, Globe, Star, Calendar, ExternalLink } from 'lucide-react';
import { connectDB } from '@/lib/db/mongoose';
import Article from '@/models/Article';
import { IArticle, ContentBlock } from '@/types';
import ArticleCard from '@/components/public/ArticleCard';
import ShareButtons from '@/components/public/ShareButtons';
import AuthorCard from '@/components/public/AuthorCard';
import ArticleBreadcrumb from '@/components/public/ArticleBreadcrumb';
import InstagramEmbed from '@/components/public/InstagramEmbed';
import VideoEmbed from '@/components/public/VideoEmbed';
import ImageGallery from '@/components/public/ImageGallery';
import NewsletterSection from '@/components/public/NewsletterSection';
import SmartImage from '@/components/shared/SmartImage';
import CommentsSection from '@/components/public/CommentsSection';
import Image from 'next/image';

interface Props {
  params: { category: string; slug: string };
}

async function getArticle(slug: string): Promise<IArticle | null> {
  try {
    await connectDB();
    const article = await Article.findOne({ slug, status: 'published' })
      .populate('author', 'name avatar bio website socialLinks')
      .populate('category', 'name slug description color')
      .populate('tags', 'name slug')
      .populate({
        path: 'relatedArticles',
        select: 'title slug featuredImage excerpt publishedAt readingTime',
        populate: [
          { path: 'author', select: 'name' },
          { path: 'category', select: 'name slug' },
        ],
      })
      .lean();
    return article as unknown as IArticle;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getArticle(params.slug);
  if (!article) return { title: 'Article Not Found' };

  const category = typeof article.category === 'object' ? article.category : null;
  const author = typeof article.author === 'object' ? article.author : null;
  const seo = article.seo;

  return {
    title: seo?.seoTitle || article.title,
    description: seo?.metaDescription || article.excerpt,
    keywords: seo?.keywords,
    openGraph: {
      title: seo?.ogTitle || article.title,
      description: seo?.ogDescription || article.excerpt,
      type: 'article',
      publishedTime: article.publishedAt?.toString(),
      authors: author ? [author.name] : undefined,
      images: seo?.ogImage || article.featuredImage
        ? [{ url: seo?.ogImage || article.featuredImage! }]
        : undefined,
    },
    twitter: {
      card: seo?.twitterCard || 'summary_large_image',
      title: seo?.ogTitle || article.title,
      description: seo?.ogDescription || article.excerpt,
    },
    alternates: {
      canonical: seo?.canonicalUrl || `/${params.category}/${params.slug}`,
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const article = await getArticle(params.slug);
  if (!article) notFound();

  const category = typeof article.category === 'object' ? article.category : null;
  const author = typeof article.author === 'object' ? article.author : null;
  const tags = article.tags?.map((t) => (typeof t === 'object' ? t : null)).filter(Boolean);
  const relatedArticles = (article.relatedArticles || []).filter(Boolean) as IArticle[];

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const articleUrl = `${siteUrl}/${params.category}/${params.slug}`;

  // JSON-LD structured data
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': article.type === 'hotel' ? 'Review' : 'BlogPosting',
    headline: article.title,
    description: article.excerpt,
    image: article.featuredImage,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    author: author ? {
      '@type': 'Person',
      name: author.name,
    } : undefined,
    publisher: {
      '@type': 'Organization',
      name: 'Nepalese Food Critic',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article>
        {/* Breadcrumb */}
        <div className="max-w-article mx-auto px-6 md:px-8 pt-8">
          <ArticleBreadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: category?.name || 'Stories', href: `/category/${category?.slug || 'stories'}` },
              { label: article.title },
            ]}
          />
        </div>

        {/* Article Header */}
        <div className="max-w-article mx-auto px-6 md:px-8 pt-8 pb-10">
          {/* Category */}
          {category && (
            <Link href={`/category/${category.slug}`} className="category-badge mb-4 block">
              {category.name}
            </Link>
          )}

          {/* Title */}
          <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-semibold text-charcoal leading-tight mb-4 text-balance">
            {article.title}
          </h1>

          {/* Subtitle */}
          {article.subtitle && (
            <p className="font-sans text-xl text-charcoal-light leading-relaxed mb-6 max-w-2xl">
              {article.subtitle}
            </p>
          )}

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-4 text-xs font-sans text-stone-dark pb-8 border-b border-stone-warm">
            {author && (
              <div className="flex items-center gap-2">
                {author.avatar && (
                  <div className="relative w-8 h-8 rounded-full overflow-hidden">
                    <Image src={author.avatar} alt={author.name} fill className="object-cover" sizes="32px" />
                  </div>
                )}
                <div>
                  <span className="block text-2xs font-sans uppercase tracking-widest text-gold">Critic</span>
                  <span className="font-medium text-charcoal">{author.name}</span>
                </div>
              </div>
            )}
            {article.publishedAt && (
              <span>{format(new Date(article.publishedAt), 'MMMM d, yyyy')}</span>
            )}
            {article.readingTime && (
              <span className="flex items-center gap-1">
                <Clock size={11} />
                {article.readingTime} min read
              </span>
            )}

            {/* Share */}
            <div className="ml-auto">
              <ShareButtons url={articleUrl} title={article.title} />
            </div>
          </div>
        </div>

        {/* Featured Image */}
        {article.featuredImage && (
          <div className="relative w-full aspect-[16/9] md:aspect-[21/9] mb-12 overflow-hidden">
            <SmartImage
              src={article.featuredImage}
              alt={article.featuredImageAlt || article.title}
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />
            {article.featuredImageCaption && (
              <div className="absolute bottom-0 left-0 right-0 px-6 py-3 bg-gradient-to-t from-charcoal/50">
                <p className="text-xs font-sans text-ivory/70 italic">{article.featuredImageCaption}</p>
              </div>
            )}

            {/* Business Name and Location Overlay */}
            {(article.featuredImageOverlayName || article.featuredImageOverlayLocation) && (
              <div className="absolute bottom-6 left-6 md:left-10 text-ivory drop-shadow-lg">
                {article.featuredImageOverlayName && <p className="font-serif text-2xl md:text-4xl font-semibold">{article.featuredImageOverlayName}</p>}
                {article.featuredImageOverlayLocation && <p className="mt-1 text-xs uppercase tracking-widest text-ivory/90">{article.featuredImageOverlayLocation}</p>}
              </div>
            )}
          </div>
        )}

        {/* Article Body */}
        <div className="max-w-article mx-auto px-6 md:px-8">
          {/* Hotel / Restaurant Info Card */}
          {(article.hotelDetails || article.restaurantDetails) && (
            <InfoCard article={article} />
          )}

          {/* Content Blocks */}
          <div className="prose-editorial">
            {article.content?.map((block) => (
              <ContentBlockRenderer key={(block as ContentBlock).id} block={block as ContentBlock} />
            ))}
          </div>

          {/* Tags */}
          {tags && tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-12 pt-8 border-t border-stone-warm">
              {tags.map((tag) => tag && (
                <Link
                  key={tag._id}
                  href={`/tag/${tag.slug}`}
                  className="px-3 py-1 text-xs font-sans font-medium text-charcoal-light border border-stone-warm hover:border-charcoal hover:text-charcoal transition-colors"
                >
                  {tag.name}
                </Link>
              ))}
            </div>
          )}

          {/* Share */}
          <div className="mt-10 pt-8 border-t border-stone-warm">
            <p className="text-xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-3">
              Share this story
            </p>
            <ShareButtons url={articleUrl} title={article.title} large />
          </div>

          {/* Author */}
          {author && (
            <div className="mt-12">
              <AuthorCard author={author} />
            </div>
          )}

          {/* Comments */}
          <CommentsSection slug={params.slug} />
        </div>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <div className="max-w-5xl divide-y divide-stone-warm border-t border-stone-warm">
            <p className="text-2xs font-sans font-semibold uppercase tracking-widest text-gold mb-2">
              Continue Reading
            </p>
            <h2 className="font-serif text-2xl font-semibold text-charcoal mb-10">
              Related Stories
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {relatedArticles.slice(0, 3).map((related) => (
                <ArticleCard key={related._id} article={related} variant="listing" />
              ))}
            </div>
          </div>
        )}
      </article>

      <NewsletterSection />
    </>
  );
}

function ContentBlockRenderer({ block }: { block: ContentBlock }) {
  switch (block.type) {
    case 'text': {
      const plain = (block.content || '').replace(/<[^>]*>/g, '').trim();
      if (!plain) return null;
      const level = block.level || 0;
      if (level === 1) return <h1 className="font-serif text-4xl md:text-5xl font-semibold text-charcoal mt-10 mb-5">{plain}</h1>;
      if (level === 2) return <h2 className="font-serif text-3xl md:text-4xl font-semibold text-charcoal mt-9 mb-4">{plain}</h2>;
      if (level === 3) return <h3 className="font-serif text-2xl md:text-3xl font-semibold text-charcoal mt-8 mb-3">{plain}</h3>;
      if (level === 4) return <h4 className="font-serif text-xl md:text-2xl font-semibold text-charcoal mt-7 mb-3">{plain}</h4>;
      if (level === 5) return <h5 className="font-serif text-lg md:text-xl font-semibold text-charcoal mt-6 mb-2">{plain}</h5>;
      if (level === 6) return <h6 className="font-serif text-base md:text-lg font-semibold text-charcoal mt-6 mb-2">{plain}</h6>;
      return (
        <div
          className="prose-editorial mb-6"
          dangerouslySetInnerHTML={{ __html: block.content || '' }}
        />
      );
    }

    case 'image':
      return (
        <figure className={`relative my-8 ${block.imageSize === 'full' ? '-mx-6 md:-mx-8' : block.imageSize === 'small' ? 'max-w-xs' : ''}`}>
          {block.imageUrl && (
            <div className="relative overflow-hidden" style={{ aspectRatio: '16/9' }}>
              <SmartImage
                src={block.imageUrl}
                alt={block.imageAlt || ''}
                fill
                className="object-cover"
                sizes="(max-width: 780px) 100vw, 780px"
              />
            </div>
          )}
          {block.imageCaption && (
            <figcaption className="text-xs font-sans text-stone-dark italic mt-2 text-center">
              {block.imageCaption}
            </figcaption>
          )}
          {(block.imageOverlayName || block.imageOverlayLocation) && (
            <div className="absolute bottom-4 left-4 text-ivory drop-shadow-lg">
              {block.imageOverlayName && <p className="font-serif text-xl md:text-2xl font-semibold">{block.imageOverlayName}</p>}
              {block.imageOverlayLocation && <p className="mt-1 text-xs uppercase tracking-widest text-ivory/90">{block.imageOverlayLocation}</p>}
            </div>
          )}
        </figure>
      );

    case 'gallery':
      return block.images ? <ImageGallery images={block.images} style={block.galleryStyle} /> : null;

    case 'instagram':
      return block.instagramUrl ? <InstagramEmbed url={block.instagramUrl} /> : null;

    case 'video':
      return block.videoUrl ? <VideoEmbed url={block.videoUrl} type={block.videoType} title={block.videoTitle} /> : null;

    case 'quote':
      return (
        <blockquote className="my-10 border-l-2 border-gold pl-6 md:pl-8">
          <p className="pull-quote mb-3">{block.quote}</p>
          {block.attribution && (
            <cite className="text-xs font-sans font-medium uppercase tracking-widest text-gold not-italic">
              — {block.attribution}
            </cite>
          )}
        </blockquote>
      );

    case 'divider':
      return (
        <div className="flex items-center gap-4 my-10">
          <div className="flex-1 h-px bg-stone-warm" />
          <div className="flex gap-1.5">
            <div className="w-1 h-1 rounded-full bg-gold/60" />
            <div className="w-1 h-1 rounded-full bg-gold/60" />
            <div className="w-1 h-1 rounded-full bg-gold/60" />
          </div>
          <div className="flex-1 h-px bg-stone-warm" />
        </div>
      );

    case 'info_card':
      return block.infoData ? <InfoCardBlock data={block.infoData} /> : null;

    default:
      return null;
  }
}

function InfoCard({ article }: { article: IArticle }) {
  const h = article.hotelDetails;
  const r = article.restaurantDetails;
  if (!h && !r) return null;

  const name = h?.hotelName || r?.restaurantName;
  const city = h?.city || r?.city;
  const country = h?.country || r?.country;
  const location = city && country ? `${city}, ${country}` : city || country;
  const priceRange = h?.priceRange || r?.priceRange;
  const rating = h?.rating;
  const website = h?.hotelWebsite || r?.restaurantWebsite;
  const mapsLink = h?.googleMapsLink || r?.googleMapsLink;
  const cuisine = r?.cuisine;

  return (
    <div className="bg-parchment border border-stone-warm p-6 md:p-8 mb-10">
      <div className="flex items-start gap-4 mb-4">
        <div>
          <p className="text-2xs font-sans font-semibold uppercase tracking-widest text-gold mb-1">
            {h ? 'Hotel Details' : 'Restaurant Details'}
          </p>
          <h3 className="font-serif text-xl font-semibold text-charcoal">{name}</h3>
          {location && (
            <p className="flex items-center gap-1 text-sm font-sans text-stone-dark mt-1">
              <MapPin size={12} />
              {location}
            </p>
          )}
        </div>
        {rating && (
          <div className="ml-auto flex items-center gap-1">
            <Star size={14} className="text-gold fill-gold" />
            <span className="font-serif text-xl font-semibold text-charcoal">{rating}</span>
            <span className="text-xs font-sans text-stone-dark">/10</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
        {priceRange && (
          <div>
            <p className="text-2xs font-sans font-semibold uppercase tracking-wider text-stone-dark mb-0.5">Price</p>
            <p className="font-sans text-charcoal">{priceRange}</p>
          </div>
        )}
        {cuisine && (
          <div>
            <p className="text-2xs font-sans font-semibold uppercase tracking-wider text-stone-dark mb-0.5">Cuisine</p>
            <p className="font-sans text-charcoal">{cuisine}</p>
          </div>
        )}
        {website && (
          <div>
            <p className="text-2xs font-sans font-semibold uppercase tracking-wider text-stone-dark mb-0.5">Website</p>
            <a
              href={website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-gold hover:underline"
            >
              <Globe size={11} />
              Visit
            </a>
          </div>
        )}
        {mapsLink && (
          <div>
            <p className="text-2xs font-sans font-semibold uppercase tracking-wider text-stone-dark mb-0.5">Location</p>
            <a
              href={mapsLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-gold hover:underline"
            >
              <ExternalLink size={11} />
              Maps
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

function InfoCardBlock({ data }: { data: NonNullable<ContentBlock['infoData']> }) {
  return (
    <div className="bg-parchment border border-stone-warm p-5 my-8 rounded-sm">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          {data.name && <h4 className="font-serif text-lg font-semibold text-charcoal">{data.name}</h4>}
          {data.location && (
            <p className="flex items-center gap-1 text-xs font-sans text-stone-dark mt-0.5">
              <MapPin size={10} />
              {data.city ? `${data.city}, ` : ''}{data.location}
            </p>
          )}
        </div>
        {data.rating && (
          <div className="flex items-center gap-0.5">
            <Star size={12} className="text-gold fill-gold" />
            <span className="font-sans text-sm font-semibold text-charcoal">{data.rating}</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-3 text-xs font-sans">
        {data.priceRange && (
          <span className="text-charcoal-light">Price: <strong className="text-charcoal">{data.priceRange}</strong></span>
        )}
        {data.cuisine && (
          <span className="text-charcoal-light">Cuisine: <strong className="text-charcoal">{data.cuisine}</strong></span>
        )}
        {data.openingHours && (
          <span className="flex items-center gap-1 text-charcoal-light">
            <Calendar size={10} />
            {data.openingHours}
          </span>
        )}
        {data.website && (
          <a href={data.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-gold hover:underline">
            <Globe size={10} />
            Website
          </a>
        )}
        {data.googleMapsLink && (
          <a href={data.googleMapsLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-gold hover:underline">
            <MapPin size={10} />
            Maps
          </a>
        )}
      </div>
    </div>
  );
}
