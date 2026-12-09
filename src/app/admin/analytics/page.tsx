'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BarChart3, Eye, FileText, Users, TrendingUp, Tag, FolderOpen, Mail } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface AnalyticsData {
  articles: {
    total: number;
    published: number;
    draft: number;
    scheduled: number;
    inReview: number;
  };
  users: number;
  categories: number;
  subscribers: number;
  popularArticles: Array<{
    _id: string;
    title: string;
    slug: string;
    viewCount: number;
    publishedAt: string;
    category?: { name: string; slug: string };
  }>;
  recentArticles: Array<{
    _id: string;
    title: string;
    status: string;
    createdAt: string;
    author?: { name: string };
  }>;
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analytics', { credentials: 'include' })
      .then((r) => r.json())
      .then((res) => {
        if (res.success) setData(res.data);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const statCards = [
    { label: 'Total Articles', value: data?.articles.total, icon: FileText, color: 'text-charcoal', bg: 'bg-parchment' },
    { label: 'Published', value: data?.articles.published, icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'In Review', value: data?.articles.inReview, icon: Eye, color: 'text-gold', bg: 'bg-gold/10' },
    { label: 'Drafts', value: data?.articles.draft, icon: FileText, color: 'text-stone-dark', bg: 'bg-stone-warm' },
    { label: 'Users', value: data?.users, icon: Users, color: 'text-terracotta', bg: 'bg-terracotta/10' },
    { label: 'Categories', value: data?.categories, icon: FolderOpen, color: 'text-charcoal-light', bg: 'bg-parchment' },
    { label: 'Subscribers', value: data?.subscribers, icon: Mail, color: 'text-wine', bg: 'bg-wine/10' },
    { label: 'Scheduled', value: data?.articles.scheduled, icon: BarChart3, color: 'text-blue-600', bg: 'bg-blue-50' },
  ];

  return (
    <div className="min-h-screen bg-ivory/50">
      <div className="bg-white border-b border-stone-warm px-8 py-5">
        <div className="flex items-center gap-3">
          <BarChart3 size={20} className="text-gold" />
          <h1 className="font-serif text-2xl font-semibold text-charcoal">Analytics</h1>
        </div>
      </div>

      <div className="p-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {statCards.map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="bg-white border border-stone-warm p-5">
              <div className={`inline-flex p-2 ${bg} mb-3`}>
                <Icon size={16} className={color} />
              </div>
              <p className="font-serif text-3xl font-semibold text-charcoal">
                {isLoading ? '—' : value ?? '—'}
              </p>
              <p className="text-xs font-sans text-stone-dark uppercase tracking-wider mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Popular articles */}
        <div className="bg-white border border-stone-warm p-6">
          <h2 className="font-serif text-lg font-semibold text-charcoal mb-5">Most Read Articles</h2>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="skeleton h-10" />
              ))}
            </div>
          ) : data?.popularArticles?.length ? (
            <div className="space-y-0 divide-y divide-stone-warm">
              {data.popularArticles.map((article, i) => (
                <div key={article._id} className="flex items-center gap-4 py-3">
                  <span className="font-display text-2xl font-light text-stone-warm w-8 text-center">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-sans text-charcoal truncate">{article.title}</p>
                    <p className="text-xs font-sans text-stone-dark mt-0.5">
                      {article.category?.name} · {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <Eye size={12} className="text-stone-mid" />
                    <span className="text-sm font-sans font-medium text-charcoal">
                      {article.viewCount.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm font-sans text-stone-dark text-center py-4">No published articles yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
