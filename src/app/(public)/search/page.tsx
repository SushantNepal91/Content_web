import { Metadata } from 'next';
import { connectDB } from '@/lib/db/mongoose';
import Article from '@/models/Article';
import { IArticle } from '@/types';
import ArticleCard from '@/components/public/ArticleCard';
import { Search } from 'lucide-react';

interface Props {
  searchParams: { q?: string };
}

export const metadata: Metadata = {
  title: 'Search — Nepalese Food Critic',
};

async function searchArticles(query: string): Promise<IArticle[]> {
  if (!query || query.length < 2) return [];

  try {
    await connectDB();
    const results = await Article.find({
      status: 'published',
      $text: { $search: query },
    })
      .sort({ score: { $meta: 'textScore' }, publishedAt: -1 })
      .limit(12)
      .populate('author', 'name avatar')
      .populate('category', 'name slug')
      .select('-content -revisions -seo')
      .lean();
    return results as unknown as IArticle[];
  } catch {
    return [];
  }
}

export default async function SearchPage({ searchParams }: Props) {
  const query = searchParams.q || '';
  const results = await searchArticles(query);

  return (
    <>
      {/* Header */}
      <div className="bg-parchment border-b border-stone-warm py-12 md:py-16">
        <div className="max-w-wide mx-auto px-6 md:px-8 lg:px-12">
          <div className="flex items-center gap-3 mb-4">
            <Search size={20} className="text-gold" />
            <p className="text-2xs font-sans font-semibold uppercase tracking-widest text-gold">Search</p>
          </div>
          {query ? (
            <>
              <h1 className="font-serif text-3xl md:text-4xl font-semibold text-charcoal mb-2">
                Results for &ldquo;{query}&rdquo;
              </h1>
              <p className="text-sm font-sans text-stone-dark">
                {results.length} {results.length === 1 ? 'story' : 'stories'} found
              </p>
            </>
          ) : (
            <h1 className="font-serif text-3xl font-semibold text-charcoal">
              Search stories
            </h1>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="max-w-wide mx-auto px-6 md:px-8 lg:px-12 py-12 md:py-16">
        {!query ? (
          <div className="text-center py-20">
            <p className="font-serif text-xl text-charcoal-light">Enter a search term to find stories.</p>
          </div>
        ) : results.length === 0 ? (
          <div className="text-center py-20">
            <p className="font-serif text-xl text-charcoal-light mb-2">No results found</p>
            <p className="text-sm font-sans text-stone-dark">Try different keywords or browse our categories.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
            {results.map((article) => (
              <ArticleCard key={article._id} article={article} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
