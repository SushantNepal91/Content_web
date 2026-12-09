import Link from 'next/link';
import { connectDB } from '@/lib/db/mongoose';
import Article from '@/models/Article';
import { IArticle } from '@/types';
import ArticleCard from '@/components/public/ArticleCard';
import { TrendingUp } from 'lucide-react';

async function getPopularArticles(): Promise<IArticle[]> {
  try {
    await connectDB();
    const articles = await Article.find({ status: 'published' })
      .sort({ viewCount: -1, publishedAt: -1 })
      .limit(4)
      .populate('author', 'name avatar')
      .populate('category', 'name slug')
      .select('-content -revisions -seo -hotelDetails -restaurantDetails')
      .lean();
    return articles as unknown as IArticle[];
  } catch {
    return [];
  }
}

export default async function PopularStories() {
  const articles = await getPopularArticles();
  if (articles.length === 0) return null;

  const [primary, ...rest] = articles;

  return (
    <section className="py-16 md:py-24 bg-parchment">
      <div className="max-w-wide mx-auto px-6 md:px-8 lg:px-12">
        {/* Header */}
        <div className="flex items-center gap-3 mb-10 md:mb-14">
          <TrendingUp size={18} className="text-gold" />
          <div>
            <p className="text-2xs font-sans font-semibold uppercase tracking-widest text-gold mb-1">
              Most Read
            </p>
            <h2 className="font-serif text-2xl md:text-3xl font-semibold text-charcoal">
              Popular right now
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Primary */}
          {primary && (
            <div className="lg:col-span-5">
              <ArticleCard article={primary} variant="default" />
            </div>
          )}

          {/* List */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {rest.map((article, index) => (
              <div key={article._id} className="flex items-start gap-4">
                <span className="font-display text-4xl font-light text-stone-warm leading-none flex-shrink-0 pt-1">
                  {String(index + 2).padStart(2, '0')}
                </span>
                <ArticleCard article={article} variant="minimal" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
