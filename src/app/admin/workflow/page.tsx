'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/shared/AuthProvider';
import { CheckCircle, XCircle, MessageSquare, Clock, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

interface Article {
  _id: string;
  title: string;
  slug: string;
  status: string;
  type: string;
  createdAt: string;
  author?: { name: string };
  category?: { name: string };
  reviewNotes?: string;
}

const statusConfig: Record<string, { label: string; color: string }> = {
  draft: { label: 'Draft', color: 'bg-stone-warm text-stone-dark' },
  in_review: { label: 'In Review', color: 'bg-gold/20 text-gold-dark' },
  changes_requested: { label: 'Changes Needed', color: 'bg-terracotta/20 text-terracotta' },
  approved: { label: 'Approved', color: 'bg-green-100 text-green-700' },
  scheduled: { label: 'Scheduled', color: 'bg-blue-100 text-blue-700' },
  published: { label: 'Published', color: 'bg-charcoal/10 text-charcoal' },
  archived: { label: 'Archived', color: 'bg-stone-warm text-stone-mid' },
};

export default function WorkflowPage() {
  const { user } = useAuth();
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeStatus, setActiveStatus] = useState('in_review');
  const [reviewNotes, setReviewNotes] = useState('');
  const [actionTarget, setActionTarget] = useState<string | null>(null);

  const isSuperAdmin = user?.role === 'super_admin';

  const fetchArticles = () => {
    const params = new URLSearchParams({ status: activeStatus, limit: '20' });
    fetch(`/api/articles?${params}`, { credentials: 'include' })
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setArticles(data.data);
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    setIsLoading(true);
    fetchArticles();
  }, [activeStatus]);

  const updateStatus = async (slug: string, newStatus: string, notes?: string) => {
    try {
      const res = await fetch(`/api/articles/${slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status: newStatus, reviewNotes: notes }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Article ${newStatus.replace('_', ' ')}`);
        setActionTarget(null);
        setReviewNotes('');
        fetchArticles();
      } else {
        toast.error(data.error || 'Failed');
      }
    } catch {
      toast.error('Action failed');
    }
  };

  const workflowStatuses = ['in_review', 'changes_requested', 'approved', 'published', 'draft', 'archived'];

  return (
    <div className="min-h-screen bg-ivory/50">
      <div className="bg-white border-b border-stone-warm px-8 py-5">
        <h1 className="font-serif text-2xl font-semibold text-charcoal">Content Workflow</h1>
        <p className="text-sm font-sans text-stone-dark mt-0.5">Review and manage article status</p>
      </div>

      {/* Status tabs */}
      <div className="bg-white border-b border-stone-warm px-8 flex gap-0 overflow-x-auto">
        {workflowStatuses.map((status) => (
          <button
            key={status}
            onClick={() => setActiveStatus(status)}
            className={`px-5 py-3 text-xs font-sans font-semibold uppercase tracking-wider border-b-2 transition-colors flex-shrink-0 ${
              activeStatus === status
                ? 'border-charcoal text-charcoal'
                : 'border-transparent text-stone-dark hover:text-charcoal'
            }`}
          >
            {statusConfig[status]?.label || status}
          </button>
        ))}
      </div>

      <div className="p-8">
        {isLoading ? (
          <div className="text-center py-8">
            <div className="w-6 h-6 border-2 border-gold/30 border-t-gold rounded-full animate-spin mx-auto" />
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-16 bg-white border border-stone-warm">
            <p className="font-serif text-lg text-charcoal-light">No articles with this status.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {articles.map((article) => (
              <div key={article._id} className="bg-white border border-stone-warm p-5">
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-serif text-lg font-semibold text-charcoal line-clamp-1">
                      {article.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 mt-1">
                      <span className="text-xs font-sans text-stone-dark">{article.author?.name}</span>
                      <span className="text-stone-mid">·</span>
                      <span className="text-xs font-sans text-stone-dark">{article.category?.name}</span>
                      <span className="text-stone-mid">·</span>
                      <span className="text-xs font-sans text-stone-dark">
                        {formatDistanceToNow(new Date(article.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    {article.reviewNotes && (
                      <div className="mt-2 p-3 bg-parchment border-l-2 border-gold">
                        <p className="text-xs font-sans text-charcoal-light italic">{article.reviewNotes}</p>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {isSuperAdmin && (
                      <Link
                        href={`/admin/articles/${article.slug}/edit`}
                        className="p-2 text-stone-dark hover:text-charcoal border border-stone-warm hover:border-charcoal transition-colors"
                        title="Edit"
                      >
                        <Eye size={14} />
                      </Link>
                    )}

                    {/* Admin workflow actions */}
                    {activeStatus === 'in_review' && (
                      <>
                        <button
                          onClick={() => updateStatus(article.slug, 'approved')}
                          className="p-2 text-green-600 border border-green-200 hover:bg-green-50 transition-colors"
                          title="Approve"
                        >
                          <CheckCircle size={14} />
                        </button>
                        <button
                          onClick={() => setActionTarget(article.slug)}
                          className="p-2 text-terracotta border border-terracotta/30 hover:bg-terracotta/10 transition-colors"
                          title="Request Changes"
                        >
                          <MessageSquare size={14} />
                        </button>
                      </>
                    )}

                    {activeStatus === 'approved' && isSuperAdmin && (
                      <button
                        onClick={() => updateStatus(article.slug, 'published')}
                        className="px-4 py-2 text-xs font-sans font-medium bg-charcoal text-ivory hover:bg-charcoal-soft transition-colors"
                      >
                        Publish
                      </button>
                    )}
                  </div>
                </div>

                {/* Notes form */}
                {actionTarget === article.slug && (
                  <div className="mt-4 pt-4 border-t border-stone-warm">
                    <label className="block text-xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-2">
                      Review Notes
                    </label>
                    <textarea
                      value={reviewNotes}
                      onChange={(e) => setReviewNotes(e.target.value)}
                      placeholder="Describe changes needed..."
                      rows={3}
                      className="w-full text-sm font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal resize-none"
                    />
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => updateStatus(article.slug, 'changes_requested', reviewNotes)}
                        className="px-4 py-2 text-xs font-sans font-medium bg-terracotta text-ivory hover:bg-terracotta-dark transition-colors"
                      >
                        Send Feedback
                      </button>
                      <button
                        onClick={() => { setActionTarget(null); setReviewNotes(''); }}
                        className="px-4 py-2 text-xs font-sans border border-stone-warm text-charcoal-light hover:border-charcoal transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
