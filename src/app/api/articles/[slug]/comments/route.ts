export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import Article from '@/models/Article';
import { ApiResponse } from '@/types';

// Strip all HTML tags to prevent stored XSS
function stripHtml(str: string): string {
  return str.replace(/<[^>]*>/g, '').trim();
}

export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    await connectDB();
    const { slug } = params;
    const article = await Article.findOne({ slug, status: 'published' }).select('comments').lean() as { comments?: unknown[] } | null;
    if (!article) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Article not found' }, { status: 404 });
    }
    return NextResponse.json<ApiResponse>({ success: true, data: article.comments || [] });
  } catch (e) {
    console.error('Comments GET error:', e);
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to fetch comments' }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    await connectDB();
    const { slug } = params;

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Invalid request body' }, { status: 400 });
    }

    const { name, email, content, rating } = body as Record<string, unknown>;

    // Validate required fields
    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Name is required' }, { status: 400 });
    }
    if (!content || typeof content !== 'string' || !content.trim()) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Comment content is required' }, { status: 400 });
    }

    // Enforce length limits
    const cleanName = stripHtml(name).slice(0, 100);
    const cleanContent = stripHtml(content).slice(0, 2000);

    if (cleanName.length < 2) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Name must be at least 2 characters' }, { status: 400 });
    }
    if (cleanContent.length < 3) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Comment is too short' }, { status: 400 });
    }

    // Validate optional email
    let cleanEmail: string | undefined;
    if (email && typeof email === 'string' && email.trim()) {
      if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
        return NextResponse.json<ApiResponse>({ success: false, error: 'Invalid email address' }, { status: 400 });
      }
      cleanEmail = email.trim().toLowerCase().slice(0, 254);
    }

    // Validate optional rating
    let cleanRating: number | undefined;
    if (rating !== undefined && rating !== null) {
      const r = Number(rating);
      if (isNaN(r) || r < 0 || r > 10) {
        return NextResponse.json<ApiResponse>({ success: false, error: 'Rating must be between 0 and 10' }, { status: 400 });
      }
      cleanRating = r;
    }

    // Only allow comments on published articles
    const article = await Article.findOne({ slug, status: 'published' });
    if (!article) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Article not found' }, { status: 404 });
    }

    const comment = {
      name: cleanName,
      email: cleanEmail,
      content: cleanContent,
      rating: cleanRating,
      createdAt: new Date(),
    };

    article.comments = article.comments || [];
    article.comments.push(comment as never);
    await article.save();

    return NextResponse.json<ApiResponse>({ success: true, data: comment }, { status: 201 });
  } catch (e) {
    console.error('Comments POST error:', e);
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to post comment' }, { status: 500 });
  }
}
