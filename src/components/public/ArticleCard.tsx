import Link from 'next/link';
import { format, formatDistanceToNow } from 'date-fns';
import { Clock } from 'lucide-react';
import { IArticle } from '@/types';
import SmartImage from '@/components/shared/SmartImage';

interface ArticleCardProps {
  article: IArticle;
  variant?: 'default' | 'large' | 'horizontal' | 'listing' | 'minimal' | 'featured';
  priority?: boolean;
}

function getArticleHref(article: IArticle): string {
  const cat = typeof article.category === 'object' ? article.category.slug : 'story';
  return `/${cat}/${article.slug}`;
}

export default function ArticleCard({ article, variant = 'default', priority = false }: ArticleCardProps) {
  const author = typeof article.author === 'object' ? article.author : null;
  const category = typeof article.category === 'object' ? article.category : null;
  const href = getArticleHref(article);

  const publishedDate = article.publishedAt
    ? formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })
    : '';

  if (variant === 'large' || variant === 'featured') {
    return (
      <article className="group relative overflow-hidden bg-charcoal">
        <div className="relative aspect-[16/10] lg:aspect-[16/9] overflow-hidden">
          {article.featuredImage ? (
            <SmartImage
              src={article.featuredImage}
              alt={article.featuredImageAlt || article.title}
              fill
              className="object-cover transition-transform duration-700 ease-editorial group-hover:scale-105"
              priority={priority}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 70vw"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-charcoal-soft to-charcoal" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/30 to-transparent" />
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 lg:p-10">
          {category && (
            <Link href={`/category/${category.slug}`} className="category-badge mb-3 inline-block">
              {category.name}
            </Link>
          )}
          <h2 className="font-serif text-2xl md:text-3xl lg:text-4xl font-semibold text-ivory leading-tight mb-3 text-balance">
            <Link href={href} className="hover:text-ivory/80 transition-colors">{article.title}</Link>
          </h2>
          {article.excerpt && (
            <p className="text-ivory/70 text-sm font-sans leading-relaxed mb-4 line-clamp-2 max-w-lg">
              {article.excerpt}
            </p>
          )}
          <div className="flex items-center gap-4 text-ivory/50">
            {author && <span className="text-xs font-sans font-medium">{author.name}</span>}
            {publishedDate && <><span className="text-ivory/30">·</span><span className="text-xs font-sans">{publishedDate}</span></>}
            {article.readingTime && (
              <><span className="text-ivory/30">·</span>
              <span className="flex items-center gap-1 text-xs font-sans"><Clock size={10} />{article.readingTime} min</span></>
            )}
          </div>
        </div>
      </article>
    );
  }

  if (variant === 'horizontal') {
    return (
      <article className="group flex gap-5 items-start">
        <Link href={href} className="flex-shrink-0 relative w-24 h-20 md:w-32 md:h-24 overflow-hidden block">
          {article.featuredImage ? (
            <SmartImage
              src={article.featuredImage}
              alt={article.featuredImageAlt || article.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="128px"
            />
          ) : (
            <div className="absolute inset-0 bg-stone-warm" />
          )}
        </Link>
        <div className="flex-1 min-w-0">
          {category && (
            <Link href={`/category/${category.slug}`} className="category-badge text-2xs mb-1 block">
              {category.name}
            </Link>
          )}
          <h3 className="font-serif text-base font-medium text-charcoal leading-snug line-clamp-2 mb-1">
            <Link href={href} className="hover:text-charcoal-soft transition-colors">{article.title}</Link>
          </h3>
          <span className="text-xs font-sans text-stone-dark">{publishedDate}</span>
        </div>
      </article>
    );
  }

  if (variant === 'minimal') {
    return (
      <article className="group border-b border-stone-warm pb-6 w-full">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            {category && (
              <Link href={`/category/${category.slug}`} className="category-badge text-2xs mb-2 block">
                {category.name}
              </Link>
            )}
            <h3 className="font-serif text-lg font-medium text-charcoal leading-snug line-clamp-2">
              <Link href={href} className="hover:text-gold transition-colors">{article.title}</Link>
            </h3>
            <div className="flex items-center gap-3 mt-2 text-xs font-sans text-stone-dark">
              {author && <span>{author.name}</span>}
              {publishedDate && <span>· {publishedDate}</span>}
            </div>
          </div>
          {article.featuredImage && (
            <Link href={href} className="flex-shrink-0 relative w-20 h-16 overflow-hidden block">
              <SmartImage
                src={article.featuredImage}
                alt={article.featuredImageAlt || article.title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="80px"
              />
            </Link>
          )}
        </div>
      </article>
    );
  }

  if (variant === 'listing') {
    const postedDate = article.publishedAt ? format(new Date(article.publishedAt), 'MMMM d, yyyy') : 'Unpublished';
    const businessName = article.featuredImageOverlayName
      || article.hotelDetails?.hotelName
      || article.restaurantDetails?.restaurantName
      || article.title;
    const businessLocation = article.featuredImageOverlayLocation
      || [article.hotelDetails?.city, article.hotelDetails?.country].filter(Boolean).join(', ')
      || [article.restaurantDetails?.city, article.restaurantDetails?.country].filter(Boolean).join(', ')
      || '';

    return (
      <article className="group grid grid-cols-[minmax(0,1fr)_9rem] sm:grid-cols-[minmax(0,1fr)_14rem] gap-5 border-b border-stone-warm py-5 first:border-t">
        <Link href={href} className="min-w-0 flex flex-col justify-between">
          <div>
            <p className="text-2xs font-sans font-semibold uppercase tracking-widest text-gold mb-2">Posted {postedDate}</p>
            {category && <p className="text-xs font-sans text-stone-dark mb-2">{category.name}</p>}
            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-charcoal leading-snug group-hover:text-charcoal-soft transition-colors">
              {article.title}
            </h3>
            {article.excerpt && <p className="mt-2 text-sm font-sans text-charcoal-light line-clamp-2">{article.excerpt}</p>}
          </div>
          {author && (
            <p className="mt-4 text-xs font-sans text-stone-dark"><span className="text-gold font-semibold uppercase tracking-wider">Critic:</span> {author.name}</p>
          )}
        </Link>

        <Link href={href} className="relative w-full h-32 sm:h-36 overflow-hidden bg-charcoal">
          {article.featuredImage ? (
            <SmartImage src={article.featuredImage} alt={article.featuredImageAlt || businessName} fill className="object-cover transition-transform duration-500 group-hover:scale-105" sizes="224px" />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-stone-warm to-parchment" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/10 to-transparent" />
          {(businessName || businessLocation) && (
            <div className="absolute bottom-3 left-3 right-3 text-ivory drop-shadow-lg">
              {businessName && <p className="font-serif text-sm sm:text-base font-bold leading-tight">{businessName}</p>}
              {businessLocation && <p className="mt-1 text-[10px] font-sans font-bold uppercase tracking-wider text-ivory/90">{businessLocation}</p>}
            </div>
          )}
        </Link>
      </article>
    );
  }

  // Default card
  return (
    <article className="group flex flex-col">
      <Link href={href} className="relative aspect-[4/3] overflow-hidden mb-4 block">
        {article.featuredImage ? (
          <SmartImage
            src={article.featuredImage}
            alt={article.featuredImageAlt || article.title}
            fill
            className="object-cover transition-transform duration-700 ease-editorial group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-stone-warm to-parchment" />
        )}
      </Link>

      <div className="flex flex-col flex-1">
        {category && (
          <Link href={`/category/${category.slug}`} className="category-badge mb-2">
            {category.name}
          </Link>
        )}
        <h3 className="font-serif text-xl font-semibold text-charcoal leading-snug mb-2 line-clamp-2 text-balance">
          <Link href={href} className="hover:text-charcoal-soft transition-colors">{article.title}</Link>
        </h3>
        {article.excerpt && (
          <p className="text-sm font-sans text-charcoal-light leading-relaxed line-clamp-2 mb-3 flex-1">
            {article.excerpt}
          </p>
        )}
        <div className="flex items-center gap-3 text-xs font-sans text-stone-dark mt-auto pt-2">
          {author && (
            <div className="flex items-center gap-1.5">
              {author.avatar && (
                <div className="relative w-5 h-5 rounded-full overflow-hidden">
                  <SmartImage src={author.avatar} alt={author.name} fill sizes="20px" />
                </div>
              )}
              <span className="font-medium">{author.name}</span>
            </div>
          )}
          {publishedDate && <span className="text-stone-mid">· {publishedDate}</span>}
          {article.readingTime && (
            <span className="flex items-center gap-1 text-stone-mid">
              <Clock size={10} />{article.readingTime} min
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
