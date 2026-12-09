import Link from 'next/link';
import { ArrowRight, Clock } from 'lucide-react';
import { connectDB } from '@/lib/db/mongoose';
import Article from '@/models/Article';
import { IArticle } from '@/types';
import { formatDistanceToNow } from 'date-fns';
import SmartImage from '@/components/shared/SmartImage';

const categoryRoutes: Record<string, string> = {
  hotels: '/hotels',
  restaurants: '/restaurants',
  cafes: '/cafes',
  'food-and-drinks': '/food-and-drinks',
  'food-drink': '/food-and-drinks',
  stories: '/stories',
  story: '/stories',
  destinations: '/destinations',
};

async function getFeaturedArticle(): Promise<IArticle | null> {
  try {
    await connectDB();
    const article = await Article.findOne({ status: 'published', isFeatured: true })
      .sort({ featuredOrder: 1, publishedAt: -1 })
      .populate('author', 'name')
      .populate('category', 'name slug')
      .lean();
    return article as unknown as IArticle;
  } catch {
    return null;
  }
}

export default async function HeroSection() {
  const article = await getFeaturedArticle();

  if (!article) {
    return (
      <section className="relative h-screen min-h-[600px] max-h-[900px] bg-charcoal flex items-end">
        <div className="absolute inset-0 bg-gradient-to-b from-charcoal/20 to-charcoal/80" />
        <div className="relative z-10 max-w-wide mx-auto px-6 md:px-8 lg:px-12 pb-16 md:pb-24">
          <p className="category-badge mb-4">Welcome</p>
          <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-semibold text-ivory leading-tight max-w-3xl text-balance">
            Discover extraordinary places, one story at a time.
          </h1>
        </div>
      </section>
    );
  }

  const category = typeof article.category === 'object' ? article.category : null;
  const author = typeof article.author === 'object' ? article.author : null;
  const publishedDate = article.publishedAt
    ? formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })
    : '';

  return (
    <section className="relative h-screen min-h-[600px] max-h-[900px] bg-charcoal overflow-hidden group">
      {/* Background image */}
      {article.featuredImage && (
        <SmartImage
          src={article.featuredImage}
          alt={article.featuredImageAlt || article.title}
          fill
          priority
          className="object-cover transition-transform duration-[10s] ease-out group-hover:scale-105"
          sizes="100vw"
        />
      )}

      {/* Overlays */}
      <div className="absolute inset-0 bg-gradient-to-r from-charcoal/70 via-charcoal/30 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/10 to-transparent" />

      {/* Decorative element */}
      <div className="absolute top-32 right-12 writing-vertical text-xs font-sans font-medium tracking-[0.3em] uppercase text-ivory/30 hidden xl:block">
        Featured Story
      </div>

      {/* Content */}
      <div className="absolute bottom-0 left-0 right-0 z-10">
        <div className="max-w-wide mx-auto px-6 md:px-8 lg:px-12 pb-16 md:pb-24">
          <div className="max-w-2xl">
            {category && (
              <Link
                href={categoryRoutes[category.slug] || `/category/${category.slug}`}
                className="category-badge mb-4 block"
              >
                {category.name}
              </Link>
            )}

            <h1 className="font-serif text-3xl md:text-5xl lg:text-6xl font-semibold text-ivory leading-tight mb-4 text-balance">
              {article.title}
            </h1>

            {article.subtitle && (
              <p className="text-base md:text-lg font-sans text-ivory/70 leading-relaxed mb-6 max-w-lg">
                {article.subtitle}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 mb-8 text-ivory/50 text-xs font-sans">
              {author && (
                <span className="font-medium text-ivory/70">{author.name}</span>
              )}
              {publishedDate && <span>· {publishedDate}</span>}
              {article.readingTime && (
                <span className="flex items-center gap-1">
                  <Clock size={10} />
                  {article.readingTime} min read
                </span>
              )}
            </div>

            <Link
              href={`/${category?.slug || 'story'}/${article.slug}`}
              className="inline-flex items-center gap-3 group/btn"
            >
              <span className="text-sm font-sans font-semibold uppercase tracking-widest text-ivory border-b border-ivory/40 pb-0.5 transition-all group-hover/btn:border-gold group-hover/btn:text-gold">
                Read Story
              </span>
              <ArrowRight
                size={16}
                className="text-ivory/60 transition-all group-hover/btn:text-gold group-hover/btn:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 right-12 hidden md:flex flex-col items-center gap-2">
        <div className="h-12 w-px bg-ivory/20 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full bg-ivory/60 h-4 animate-bounce" />
        </div>
        <span className="text-2xs font-sans uppercase tracking-widest text-ivory/30 writing-vertical">Scroll</span>
      </div>
    </section>
  );
}
