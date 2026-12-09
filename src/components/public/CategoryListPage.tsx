import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connectDB } from '@/lib/db/mongoose';
import Category from '@/models/Category';
import Article from '@/models/Article';
import { IArticle, ICategory } from '@/types';
import ArticleCard from '@/components/public/ArticleCard';
import ArticleBreadcrumb from '@/components/public/ArticleBreadcrumb';

interface Props {
  params: { slug: string } | { slug: string };
  slug: string;
}

async function getCategoryData(slug: string): Promise<{ category: ICategory; articles: IArticle[]; total: number } | null> {
  try {
    await connectDB();
    const category = await Category.findOne({ slug, isActive: true }).lean();

    // If no Category document exists for this slug, fall back to querying by article `type`.
    if (!category) {
      // map common plural route slugs to article types
      const map: Record<string, string> = {
        hotels: 'hotel',
        restaurants: 'restaurant',
        cafes: 'cafe',
        'food-and-drinks': 'food',
        'food-drink': 'food',
        stories: 'story',
        story: 'story',
        destinations: 'travel',
      };
      const articleType = map[slug] || slug.replace(/s$/i, '');

      const page = 1;
      const limit = 12;
      const skip = (page - 1) * limit;

      const [articles, total] = await Promise.all([
        Article.find({ type: articleType, status: 'published' })
          .sort({ publishedAt: -1 })
          .skip(skip)
          .limit(limit)
          .populate('author', 'name avatar')
          .populate('category', 'name slug color')
          .select('-content -revisions -seo')
          .lean(),
        Article.countDocuments({ type: articleType, status: 'published' }),
      ]);

      return {
        category: { _id: '', name: (slug || articleType).replace(/-/g, ' '), slug: slug } as unknown as ICategory,
        articles: articles as unknown as IArticle[],
        total,
      };
    }

    const page = 1;
    const limit = 12;
    const skip = (page - 1) * limit;

    const [articles, total] = await Promise.all([
      Article.find({ category: (category as unknown as { _id: string })._id, status: 'published' })
        .sort({ publishedAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('author', 'name avatar')
        .populate('category', 'name slug color')
        .select('-content -revisions -seo')
        .lean(),
      Article.countDocuments({ category: (category as unknown as { _id: string })._id, status: 'published' }),
    ]);

    return {
      category: category as unknown as ICategory,
      articles: articles as unknown as IArticle[],
      total,
    };
  } catch (e) {
    // If DB is unavailable (dev environment without MONGO), render a safe
    // fallback so category routes still show a page instead of a 404.
    return {
      category: { _id: '', name: slug.replace(/-/g, ' '), slug } as unknown as ICategory,
      articles: [],
      total: 0,
    };
  }
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const data = await getCategoryData(params.slug);
  if (!data) return { title: 'Category Not Found' };

  return {
    title: `${data.category.name} — Nepalese Food Critic`,
    description: data.category.description || `Explore ${data.category.name} reviews and stories on Nepalese Food Critic.`,
    openGraph: {
      title: data.category.name,
      description: data.category.description,
      images: data.category.image ? [{ url: data.category.image }] : undefined,
    },
  };
}

export default async function CategoryListPage({ slug }: { slug: string }) {
  const data = await getCategoryData(slug);
  if (!data) notFound();

  const { category, articles, total } = data;

  return (
    <>
      <div className="bg-parchment border-b border-stone-warm py-12 md:py-16">
        <div className="max-w-wide mx-auto px-6 md:px-8 lg:px-12">
          <ArticleBreadcrumb
            items={[{ label: 'Home', href: '/' }, { label: category.name }]}
          />
          <div className="mt-6">
            <p className="text-2xs font-sans font-semibold uppercase tracking-widest text-gold mb-2">
              Category
            </p>
            <h1 className="font-serif text-4xl md:text-5xl font-semibold text-charcoal mb-3">
              {category.name}
            </h1>
            {category.description && (
              <p className="text-base font-sans text-charcoal-light max-w-lg leading-relaxed">
                {category.description}
              </p>
            )}
            <p className="text-xs font-sans text-stone-dark mt-3">{total} stories</p>
          </div>
        </div>
      </div>

      <div className="max-w-wide mx-auto px-6 md:px-8 lg:px-12 py-12 md:py-16">
        {articles.length === 0 ? (
          <div className="text-center py-20">
            <p className="font-serif text-xl text-charcoal-light">No stories yet in this category.</p>
          </div>
        ) : (
          <div className="max-w-5xl mx-auto divide-y divide-stone-warm border-t border-stone-warm">
            {articles.map((article) => (
              <ArticleCard key={article._id} article={article} variant="listing" />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
