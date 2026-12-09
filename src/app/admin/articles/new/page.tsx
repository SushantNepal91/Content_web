'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/shared/AuthProvider';
import ArticleEditor from '@/components/admin/ArticleEditor';

export default function NewArticlePage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user?.role !== 'super_admin') {
      router.push('/admin');
    }
  }, [user, isLoading, router]);

  if (isLoading || user?.role !== 'super_admin') return null;

  return <ArticleEditor />;
}
