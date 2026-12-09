export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import Article from '@/models/Article';
import { ApiResponse } from '@/types';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q');
    const limit = parseInt(searchParams.get('limit') || '10');

    if (!q || q.trim().length < 2) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Query too short' }, { status: 400 });
    }

    const results = await Article.find({
      status: 'published',
      $text: { $search: q },
    })
      .select('title slug excerpt featuredImage category publishedAt type')
      .populate('category', 'name slug')
      .sort({ score: { $meta: 'textScore' }, publishedAt: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json<ApiResponse>({ success: true, data: results });
  } catch {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Search failed' }, { status: 500 });
  }
}
