import Link from 'next/link';
import Image from 'next/image';
import { connectDB } from '@/lib/db/mongoose';
import Article from '@/models/Article';
import { IArticle } from '@/types';
import ArticleCard from '@/components/public/ArticleCard';
import { formatDistanceToNow } from 'date-fns';
import { Clock } from 'lucide-react';

async function getFeaturedArticles(): Promise<IArticle[]> {
  try {
    await connectDB();
    const articles = await Article.find({ status: 'published' })
      .sort({ isFeatured: -1, publishedAt: -1 })
      .limit(5)
      .populate('author', 'name avatar')
      .populate('category', 'name slug')
      .lean();
    return articles as unknown as IArticle[];
  } catch {
    return [];
  }
}

export default async function FeaturedGrid() {
  const articles = await getFeaturedArticles();
  if (articles.length === 0) return null;

  const [primary, ...rest] = articles;

  return (
    <section className="py-16 md:py-24">
      <div className="max-w-wide mx-auto px-6 md:px-8 lg:px-12">
        {/* Section header */}
        <div className="flex items-center justify-between mb-10 md:mb-14">
          <div>
            <p className="text-2xs font-sans font-semibold uppercase tracking-widest text-gold mb-2">
              Featured Stories
            </p>
            <h2 className="font-serif text-2xl md:text-3xl font-semibold text-charcoal">
              Not to be missed
            </h2>
          </div>
          <Link
            href="/stories"
            className="text-xs font-sans font-medium uppercase tracking-widest text-charcoal-light hover:text-charcoal transition-colors hidden md:block"
          >
            View all →
          </Link>
        </div>

        {/* Editorial grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
          {/* Primary large article */}
          {primary && (
            <div className="lg:col-span-7">
              <ArticleCard article={primary} variant="large" priority />
            </div>
          )}

          {/* Secondary articles */}
          <div className="lg:col-span-5 grid grid-cols-1 gap-6">
            {rest.slice(0, 2).map((article) => (
              <ArticleCard key={article._id} article={article} variant="horizontal" />
            ))}
          </div>
        </div>

        {/* Bottom row */}
        {rest.length > 2 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {rest.slice(2, 4).map((article) => (
              <ArticleCard key={article._id} article={article} variant="minimal" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
