export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import Tag from '@/models/Tag';
import { getTokenFromRequest } from '@/lib/auth/middleware';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { generateSlug, ensureUniqueSlug } from '@/lib/utils/slug';
import { ApiResponse } from '@/types';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const popular = searchParams.get('popular');
    const limit = parseInt(searchParams.get('limit') || '50');

    const query: Record<string, unknown> = {};
    const tags = await Tag.find(query)
      .sort(popular === 'true' ? { articleCount: -1 } : { name: 1 })
      .limit(limit)
      .lean();
    return NextResponse.json<ApiResponse>({ success: true, data: tags });
  } catch {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to fetch tags' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const token = getTokenFromRequest(req);
  if (!token) return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });

  let user;
  try { user = verifyAccessToken(token); } catch {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Invalid token' }, { status: 401 });
  }

  try {
    await connectDB();
    const body = await req.json();
    const names: string[] = Array.isArray(body.names) ? body.names : [body.name];

    const createdTags = [];
    for (const name of names) {
      if (!name) continue;
      const baseSlug = generateSlug(name);
      const slug = await ensureUniqueSlug(baseSlug, Tag);
      try {
        const tag = await Tag.findOneAndUpdate(
          { slug },
          { $setOnInsert: { name, slug } },
          { upsert: true, new: true }
        );
        createdTags.push(tag);
      } catch {}
    }

    return NextResponse.json<ApiResponse>({ success: true, data: createdTags, message: 'Tags created' }, { status: 201 });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to create tags' }, { status: 500 });
  }
}
