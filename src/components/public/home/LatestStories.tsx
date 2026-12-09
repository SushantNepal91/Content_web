import Link from 'next/link';
import { connectDB } from '@/lib/db/mongoose';
import Article from '@/models/Article';
import { IArticle } from '@/types';
import ArticleCard from '@/components/public/ArticleCard';

async function getLatestArticles(): Promise<IArticle[]> {
  try {
    await connectDB();
    const articles = await Article.find({ status: 'published' })
      .sort({ publishedAt: -1 })
      .limit(6)
      .populate('author', 'name avatar')
      .populate('category', 'name slug')
      .select('-content -revisions -seo -hotelDetails -restaurantDetails')
      .lean();
    return articles as unknown as IArticle[];
  } catch {
    return [];
  }
}

export default async function LatestStories() {
  const articles = await getLatestArticles();
  if (articles.length === 0) return null;

  return (
    <section className="py-16 md:py-24">
      <div className="max-w-wide mx-auto px-6 md:px-8 lg:px-12">
        {/* Header */}
        <div className="flex items-end justify-between mb-10 md:mb-14">
          <div>
            <p className="text-2xs font-sans font-semibold uppercase tracking-widest text-gold mb-2">
              Latest
            </p>
            <h2 className="font-serif text-2xl md:text-3xl font-semibold text-charcoal">
              Recent stories
            </h2>
          </div>
          <Link
            href="/stories"
            className="text-xs font-sans font-medium uppercase tracking-widest text-charcoal-light hover:text-charcoal transition-colors"
          >
            All stories →
          </Link>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
          {articles.map((article) => (
            <ArticleCard key={article._id} article={article} variant="default" />
          ))}
        </div>
      </div>
    </section>
  );
}
