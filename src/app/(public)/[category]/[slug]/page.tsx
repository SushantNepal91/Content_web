import { Metadata } from 'next';
import ArticleDetailPage, { getArticleBySlug } from '@/components/public/ArticleDetailPage';

interface Props { params: { category: string; slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getArticleBySlug(params.slug);
  if (!article) return { title: 'Not Found' };
  const seo = article.seo;
  return {
    title: seo?.seoTitle || article.title,
    description: seo?.metaDescription || article.excerpt,
    openGraph: {
      title: seo?.ogTitle || article.title,
      description: seo?.ogDescription || article.excerpt,
      type: 'article',
      images: seo?.ogImage || article.featuredImage ? [{ url: (seo?.ogImage || article.featuredImage)! }] : undefined,
    },
    alternates: { canonical: seo?.canonicalUrl || `/${params.category}/${params.slug}` },
  };
}

export default async function Page({ params }: Props) {
  return <ArticleDetailPage slug={params.slug} categoryParam={params.category} />;
}
