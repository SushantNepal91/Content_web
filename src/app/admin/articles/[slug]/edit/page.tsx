'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/shared/AuthProvider';
import ArticleEditor from '@/components/admin/ArticleEditor';
import { IArticle } from '@/types';

export default function EditArticlePage({ params }: { params: { slug: string } }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [article, setArticle] = useState<IArticle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && user?.role !== 'super_admin') {
      router.push('/admin/articles');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (!isLoading && user?.role === 'super_admin') {
      fetch(`/api/articles/${params.slug}`, { credentials: 'include' })
        .then((r) => r.json())
        .then((data) => {
          if (data.success) setArticle(data.data);
          else router.push('/admin/articles');
        })
        .finally(() => setLoading(false));
    }
  }, [params.slug, isLoading, user, router]);

  if (isLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-6 h-6 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
      </div>
    );
  }

  if (!article) return null;

  return <ArticleEditor initialData={article} />;
}
