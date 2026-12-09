import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connectDB } from '@/lib/db/mongoose';
import Tag from '@/models/Tag';
import Article from '@/models/Article';
import { IArticle, ITag } from '@/types';
import ArticleCard from '@/components/public/ArticleCard';
import ArticleBreadcrumb from '@/components/public/ArticleBreadcrumb';
import { Hash } from 'lucide-react';

interface Props {
  params: { slug: string };
}

async function getTagData(slug: string): Promise<{ tag: ITag; articles: IArticle[]; total: number } | null> {
  try {
    await connectDB();
    const tag = await Tag.findOne({ slug }).lean();
    if (!tag) return null;

    const tagDoc = tag as unknown as ITag;
    const [articles, total] = await Promise.all([
      Article.find({ tags: (tagDoc as unknown as { _id: string })._id, status: 'published' })
        .sort({ publishedAt: -1 })
        .limit(12)
        .populate('author', 'name avatar')
        .populate('category', 'name slug color')
        .select('-content -revisions -seo')
        .lean(),
      Article.countDocuments({ tags: (tagDoc as unknown as { _id: string })._id, status: 'published' }),
    ]);

    return { tag: tagDoc, articles: articles as unknown as IArticle[], total };
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getTagData(params.slug);
  if (!data) return { title: 'Tag Not Found' };
  return {
    title: `#${data.tag.name} — The Palate Journal`,
    description: `Browse all articles tagged with "${data.tag.name}" on The Palate Journal.`,
  };
}

export default async function TagPage({ params }: Props) {
  const data = await getTagData(params.slug);
  if (!data) notFound();

  const { tag, articles, total } = data;

  return (
    <>
      <div className="bg-parchment border-b border-stone-warm py-12 md:py-16">
        <div className="max-w-wide mx-auto px-6 md:px-8 lg:px-12">
          <ArticleBreadcrumb items={[{ label: 'Home', href: '/' }, { label: `#${tag.name}` }]} />
          <div className="mt-6 flex items-center gap-3">
            <Hash size={28} className="text-gold" />
            <div>
              <h1 className="font-serif text-4xl md:text-5xl font-semibold text-charcoal">{tag.name}</h1>
              <p className="text-xs font-sans text-stone-dark mt-1">{total} stories</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-wide mx-auto px-6 md:px-8 lg:px-12 py-12 md:py-16">
        {articles.length === 0 ? (
          <div className="text-center py-20">
            <p className="font-serif text-xl text-charcoal-light">No stories with this tag yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
            {articles.map((article) => (
              <ArticleCard key={article._id} article={article} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
