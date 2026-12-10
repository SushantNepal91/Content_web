'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/shared/AuthProvider';
import {
  FileText,
  Eye,
  TrendingUp,
  Users,
  CheckCircle,
  Clock,
  PlusCircle,
  ArrowRight,
  Activity,
} from 'lucide-react';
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
    featuredImage?: string;
    category?: { name: string; slug: string };
    publishedAt: string;
  }>;
  recentArticles: Array<{
    _id: string;
    title: string;
    slug: string;
    status: string;
    createdAt: string;
    author?: { name: string };
    category?: { name: string };
  }>;
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analytics', { credentials: 'include' })
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setAnalytics(data.data);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const isSuperAdmin = user?.role === 'super_admin';

  const stats = [
    {
      label: 'Published',
      value: analytics?.articles.published ?? '—',
      icon: CheckCircle,
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
    {
      label: 'Drafts',
      value: analytics?.articles.draft ?? '—',
      icon: FileText,
      color: 'text-charcoal-light',
      bg: 'bg-parchment',
    },
    {
      label: 'In Review',
      value: analytics?.articles.inReview ?? '—',
      icon: Clock,
      color: 'text-gold',
      bg: 'bg-gold/10',
    },
    {
      label: 'Subscribers',
      value: analytics?.subscribers ?? '—',
      icon: Users,
      color: 'text-terracotta',
      bg: 'bg-terracotta/10',
    },
  ];

  const statusColors: Record<string, string> = {
    draft: 'bg-stone-warm text-stone-dark',
    in_review: 'bg-gold/20 text-gold-dark',
    approved: 'bg-green-100 text-green-700',
    published: 'bg-charcoal/10 text-charcoal',
    scheduled: 'bg-blue-100 text-blue-700',
    changes_requested: 'bg-terracotta/20 text-terracotta',
    archived: 'bg-stone-warm text-stone-mid',
  };

  return (
    <div className="min-h-screen bg-ivory/50">
      {/* Header */}
      <div className="bg-white border-b border-stone-warm px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-charcoal">
              Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]}
            </h1>
            <p className="text-sm font-sans text-stone-dark mt-0.5">
              Here&apos;s what&apos;s happening on Nepalese Food Critic.
            </p>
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

      <div className="p-8">
        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="bg-white border border-stone-warm p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className={`p-2 ${stat.bg}`}>
                    <Icon size={16} className={stat.color} />
                  </div>
                </div>
                <p className="font-serif text-3xl font-semibold text-charcoal">
                  {isLoading ? <span className="skeleton inline-block w-12 h-8" /> : stat.value}
                </p>
                <p className="text-xs font-sans text-stone-dark uppercase tracking-wider mt-1">
                  {stat.label}
                </p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Popular articles */}
          <div className="bg-white border border-stone-warm p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <TrendingUp size={16} className="text-gold" />
                <h2 className="font-serif text-lg font-semibold text-charcoal">Most Read</h2>
              </div>
              <Link href="/admin/analytics" className="text-xs font-sans text-stone-dark hover:text-charcoal">
                View all <ArrowRight size={10} className="inline" />
              </Link>
            </div>

            <div className="space-y-4">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="skeleton w-12 h-9 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="skeleton h-3 w-full mb-1.5" />
                      <div className="skeleton h-3 w-24" />
                    </div>
                  </div>
                ))
              ) : analytics?.popularArticles?.length ? (
                analytics.popularArticles.map((article, i) => (
                  <div key={article._id} className="flex items-start gap-3">
                    <span className="font-display text-2xl font-light text-stone-warm flex-shrink-0 leading-none pt-0.5">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/admin/articles/${article.slug}/edit`}
                        className="text-sm font-sans text-charcoal hover:text-gold transition-colors line-clamp-1"
                      >
                        {article.title}
                      </Link>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Eye size={10} className="text-stone-mid" />
                        <span className="text-xs font-sans text-stone-dark">{article.viewCount} views</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm font-sans text-stone-dark text-center py-4">No published articles yet.</p>
              )}
            </div>
          </div>

          {/* Recent activity */}
          <div className="bg-white border border-stone-warm p-6">
            <div className="flex items-center gap-2 mb-5">
              <Activity size={16} className="text-gold" />
              <h2 className="font-serif text-lg font-semibold text-charcoal">Recent Activity</h2>
            </div>

            <div className="space-y-3">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="skeleton h-10 w-full" />
                ))
              ) : analytics?.recentArticles?.length ? (
                analytics.recentArticles.map((article) => (
                  <div key={article._id} className="flex items-start gap-3 py-2 border-b border-stone-warm last:border-0">
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/admin/articles/${article.slug}/edit`}
                        className="text-sm font-sans text-charcoal hover:text-gold transition-colors line-clamp-1"
                      >
                        {article.title}
                      </Link>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        <span className={`inline-flex items-center px-1.5 py-0.5 text-2xs font-sans font-medium uppercase tracking-wide ${statusColors[article.status] || 'bg-stone-warm text-stone-dark'}`}>
                          {article.status.replace('_', ' ')}
                        </span>
                        <span className="text-2xs font-sans text-stone-mid">
                          {formatDistanceToNow(new Date(article.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm font-sans text-stone-dark text-center py-4">No recent activity.</p>
              )}
            </div>
          </div>
        </div>

        {/* Quick links */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'All Articles', href: '/admin/articles', icon: FileText },
            { label: 'Media Library', href: '/admin/media', icon: Users },
            { label: 'Categories', href: '/admin/categories', icon: Users },
            { label: 'Analytics', href: '/admin/analytics', icon: TrendingUp },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 bg-white border border-stone-warm p-4 hover:border-charcoal transition-colors group"
              >
                <Icon size={14} className="text-stone-dark group-hover:text-charcoal" />
                <span className="text-sm font-sans text-charcoal-light group-hover:text-charcoal transition-colors">
                  {item.label}
                </span>
                <ArrowRight size={12} className="ml-auto text-stone-mid group-hover:text-charcoal" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
