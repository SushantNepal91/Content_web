import { Metadata } from 'next';
import ArticleDetailPage, { getArticleBySlug } from '@/components/public/ArticleDetailPage';

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getArticleBySlug(params.slug);
  if (!article) return { title: 'Not Found' };
  const seo = article.seo;
  const cat = typeof article.category === 'object' ? article.category : null;
  return {
    title: seo?.seoTitle || article.title,
    description: seo?.metaDescription || article.excerpt,
    openGraph: {
      title: seo?.ogTitle || article.title,
      description: seo?.ogDescription || article.excerpt,
      type: 'article',
      images: seo?.ogImage || article.featuredImage ? [{ url: (seo?.ogImage || article.featuredImage)! }] : undefined,
    },
    alternates: { canonical: seo?.canonicalUrl || `/${cat?.slug || 'story'}/${params.slug}` },
  };
}

export default async function Page({ params }: Props) {
  return <ArticleDetailPage slug={params.slug} categoryParam={params.slug} />;
}
