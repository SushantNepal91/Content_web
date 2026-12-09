export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import Category from '@/models/Category';
import { getTokenFromRequest } from '@/lib/auth/middleware';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { generateSlug, ensureUniqueSlug } from '@/lib/utils/slug';
import { ApiResponse } from '@/types';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const active = searchParams.get('active');

    const query: Record<string, unknown> = {};
    if (active !== 'false') query.isActive = true;

    const categories = await Category.find(query).sort({ name: 1 }).lean();
    return NextResponse.json<ApiResponse>({ success: true, data: categories });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to fetch categories' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const token = getTokenFromRequest(req);
  if (!token) return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });

  let user;
  try { user = verifyAccessToken(token); } catch {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Invalid token' }, { status: 401 });
  }

  if (!['super_admin', 'admin'].includes(user.role)) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Insufficient permissions' }, { status: 403 });
  }

  try {
    await connectDB();
    const body = await req.json();
    const { name, description, image, color, seo } = body;

    if (!name) return NextResponse.json<ApiResponse>({ success: false, error: 'Name is required' }, { status: 400 });

    const baseSlug = generateSlug(name);
    const slug = await ensureUniqueSlug(baseSlug, Category);

    const category = await Category.create({ name, slug, description, image, color, seo });
    return NextResponse.json<ApiResponse>({ success: true, data: category, message: 'Category created' }, { status: 201 });
  } catch (error) {
    console.error('Category POST error:', error);
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to create category' }, { status: 500 });
  }
}
