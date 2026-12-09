'use client';

import React, { useEffect, useState } from 'react';

interface Comment {
  _id?: string;
  name: string;
  email?: string;
  content: string;
  rating?: number;
  createdAt?: string;
}

export default function CommentsSection({ slug }: { slug: string }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [content, setContent] = useState('');
  const [rating, setRating] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchComments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  async function fetchComments() {
    try {
      const res = await fetch(`/api/articles/${slug}/comments`);
      const data = await res.json();
      if (data.success) setComments(data.data || []);
    } catch (e) {
      // ignore
    }
  }

  async function submitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !content) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/articles/${slug}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, content, rating }),
      });
      const data = await res.json();
      if (data.success) {
        setComments((c) => [data.data, ...c]);
        setName('');
        setEmail('');
        setContent('');
        setRating(undefined);
      }
    } catch (e) {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  async function react(type: 'likes' | 'loves' | 'useful') {
    try {
      const res = await fetch(`/api/articles/${slug}/reactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type }),
      });
      const data = await res.json();
      if (data.success) {
        // no-op for now
      }
    } catch {}
  }

  return (
    <div className="mt-12">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-serif text-xl font-semibold">Comments</h3>
        <div className="flex gap-2">
          <button onClick={() => react('likes')} className="px-3 py-1 border rounded">Like</button>
          <button onClick={() => react('loves')} className="px-3 py-1 border rounded">Love</button>
          <button onClick={() => react('useful')} className="px-3 py-1 border rounded">Useful</button>
        </div>
      </div>

      <form onSubmit={submitComment} className="space-y-3 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="p-2 border" />
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email (optional)" className="p-2 border" />
          <select value={rating ?? ''} onChange={(e) => setRating(e.target.value ? Number(e.target.value) : undefined)} className="p-2 border">
            <option value="">Rating (optional)</option>
            {[...Array(10)].map((_, i) => (
              <option key={i} value={i + 1}>{i + 1}</option>
            ))}
          </select>
        </div>
        <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write a comment..." rows={4} className="w-full p-2 border" />
        <div>
          <button type="submit" disabled={loading} className="px-4 py-2 bg-charcoal text-ivory">
            {loading ? 'Posting...' : 'Post Comment'}
          </button>
        </div>
      </form>

      <div className="space-y-4">
        {comments.map((c, idx) => (
          <div key={idx} className="border p-3 bg-white">
            <div className="flex items-center justify-between mb-2">
              <div>
                <div className="font-medium">{c.name}</div>
                <div className="text-2xs text-stone-dark">{c.createdAt ? new Date(c.createdAt).toLocaleString() : ''}</div>
              </div>
              {c.rating !== undefined && (
                <div className="text-sm font-medium">{c.rating}/10</div>
              )}
            </div>
            <div className="text-sm">{c.content}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
