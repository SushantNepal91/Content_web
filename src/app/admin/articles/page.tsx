'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/components/shared/AuthProvider';
import { formatDistanceToNow } from 'date-fns';
import { PlusCircle, Search, Filter, Edit, Trash2, Eye, MoreHorizontal, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

interface Article {
  _id: string;
  title: string;
  slug: string;
  status: string;
  type: string;
  featuredImage?: string;
  excerpt?: string;
  viewCount: number;
  readingTime: number;
  publishedAt?: string;
  createdAt: string;
  author?: { name: string };
  category?: { name: string; slug: string };
}

const statusConfig: Record<string, { label: string; className: string }> = {
  draft: { label: 'Draft', className: 'bg-stone-warm text-stone-dark' },
  in_review: { label: 'In Review', className: 'bg-gold/20 text-gold-dark' },
  changes_requested: { label: 'Changes', className: 'bg-terracotta/20 text-terracotta' },
  approved: { label: 'Approved', className: 'bg-green-100 text-green-700' },
  scheduled: { label: 'Scheduled', className: 'bg-blue-100 text-blue-700' },
  published: { label: 'Published', className: 'bg-charcoal/10 text-charcoal' },
  archived: { label: 'Archived', className: 'bg-stone-warm text-stone-mid' },
};

export default function ArticlesPage() {
  const { user } = useAuth();
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const isSuperAdmin = user?.role === 'super_admin';

  const fetchArticles = async () => {
    setIsLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: '15' });
    if (search) params.set('search', search);
    if (statusFilter) params.set('status', statusFilter);

    try {
      const res = await fetch(`/api/articles?${params}`, { credentials: 'include' });
      const data = await res.json();
      if (data.success) {
        setArticles(data.data);
        setTotal(data.pagination?.total || 0);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchArticles, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const handleDelete = async (slug: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;

    try {
      const res = await fetch(`/api/articles/${slug}`, { method: 'DELETE', credentials: 'include' });
      const data = await res.json();
      if (data.success) {
        toast.success('Article deleted');
        fetchArticles();
      } else {
        toast.error(data.error || 'Failed to delete');
      }
    } catch {
      toast.error('Failed to delete');
    }
  };

  const totalPages = Math.ceil(total / 15);

  return (
    <div className="min-h-screen bg-ivory/50">
      {/* Header */}
      <div className="bg-white border-b border-stone-warm px-8 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-charcoal">Articles</h1>
            <p className="text-sm font-sans text-stone-dark mt-0.5">{total} total articles</p>
          </div>
          {isSuperAdmin && (
            <Link
              href="/admin/articles/new"
              className="flex items-center gap-2 px-5 py-2.5 bg-charcoal text-ivory text-sm font-sans font-medium hover:bg-charcoal-soft transition-colors"
            >
              <PlusCircle size={16} />
              New Article
            </Link>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="px-8 py-4 bg-white border-b border-stone-warm flex flex-wrap items-center gap-4">
        {/* Search */}
        <div className="relative flex-1 min-w-56 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-mid" />
          <input
            type="text"
            placeholder="Search articles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm font-sans border border-stone-warm bg-ivory/50 outline-none focus:border-charcoal transition-colors"
          />
        </div>

        {/* Status filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm font-sans border border-stone-warm bg-ivory/50 outline-none focus:border-charcoal text-charcoal-light"
        >
          <option value="">All statuses</option>
          {Object.entries(statusConfig).map(([key, { label }]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="px-8 py-6">
        <div className="bg-white border border-stone-warm overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="w-6 h-6 border-2 border-gold/30 border-t-gold rounded-full animate-spin mx-auto" />
            </div>
          ) : articles.length === 0 ? (
            <div className="p-12 text-center">
              <p className="font-serif text-lg text-charcoal-light">No articles found.</p>
              {isSuperAdmin && (
                <Link href="/admin/articles/new" className="inline-flex items-center gap-2 mt-4 text-sm text-gold hover:underline">
                  <PlusCircle size={14} />
                  Create your first article
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-stone-warm">
                    <th className="px-5 py-3 text-left text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark">Article</th>
                    <th className="px-5 py-3 text-left text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark hidden md:table-cell">Category</th>
                    <th className="px-5 py-3 text-left text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark">Status</th>
                    <th className="px-5 py-3 text-left text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark hidden lg:table-cell">Views</th>
                    <th className="px-5 py-3 text-left text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark hidden lg:table-cell">Date</th>
                    <th className="px-5 py-3 text-right text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-warm">
                  {articles.map((article) => {
                    const status = statusConfig[article.status] || statusConfig.draft;
                    return (
                      <tr key={article._id} className="hover:bg-ivory/50 transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-start gap-3">
                            {article.featuredImage && (
                              <div className="relative w-12 h-9 flex-shrink-0 overflow-hidden">
                                <Image
                                  src={article.featuredImage}
                                  alt={article.title}
                                  fill
                                  className="object-cover"
                                  sizes="48px"
                                />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="text-sm font-sans font-medium text-charcoal line-clamp-1">{article.title}</p>
                              <p className="text-xs font-sans text-stone-dark mt-0.5">{article.author?.name}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 hidden md:table-cell">
                          <span className="text-sm font-sans text-charcoal-light">{article.category?.name || '—'}</span>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center px-2 py-0.5 text-2xs font-sans font-semibold uppercase tracking-wide ${status.className}`}>
                            {status.label}
                          </span>
                        </td>
                        <td className="px-5 py-4 hidden lg:table-cell">
                          <span className="text-sm font-sans text-charcoal-light">{article.viewCount}</span>
                        </td>
                        <td className="px-5 py-4 hidden lg:table-cell">
                          <span className="text-sm font-sans text-stone-dark">
                            {formatDistanceToNow(new Date(article.createdAt), { addSuffix: true })}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {article.status === 'published' && (
                              <a
                                href={`/${article.category?.slug || 'story'}/${article.slug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 text-stone-dark hover:text-charcoal transition-colors"
                                title="View"
                              >
                                <Eye size={14} />
                              </a>
                            )}
                            {isSuperAdmin && (
                              <Link
                                href={`/admin/articles/${article.slug}/edit`}
                                className="p-1.5 text-stone-dark hover:text-charcoal transition-colors"
                                title="Edit"
                              >
                                <Edit size={14} />
                              </Link>
                            )}
                            {isSuperAdmin && (
                              <button
                                onClick={() => handleDelete(article.slug, article.title)}
                                className="p-1.5 text-stone-dark hover:text-terracotta transition-colors"
                                title="Delete"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <p className="text-xs font-sans text-stone-dark">
              Page {page} of {totalPages}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 text-xs font-sans border border-stone-warm text-charcoal-light disabled:opacity-40 hover:border-charcoal transition-colors"
              >
                Previous
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1.5 text-xs font-sans border border-stone-warm text-charcoal-light disabled:opacity-40 hover:border-charcoal transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
