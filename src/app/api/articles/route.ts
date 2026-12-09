export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import Article from '@/models/Article';
import Category from '@/models/Category';
import Tag from '@/models/Tag';
import { getTokenFromRequest } from '@/lib/auth/middleware';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { generateSlug, ensureUniqueSlug, calculateReadingTime } from '@/lib/utils/slug';
import { createAuditLog } from '@/lib/utils/audit';
import { ApiResponse } from '@/types';
import { revalidateArticlePages } from '@/lib/utils/revalidate';

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const tag = searchParams.get('tag');
    const type = searchParams.get('type');
    const featured = searchParams.get('featured');
    const author = searchParams.get('author');
    const search = searchParams.get('search');

    // Check if authenticated for drafts
    const token = getTokenFromRequest(req);
    let isAuthenticated = false;
    if (token) {
      try {
        verifyAccessToken(token);
        isAuthenticated = true;
      } catch {}
    }

    const query: Record<string, unknown> = {};

    // Public users can only see published articles
    if (!isAuthenticated) {
      query.status = 'published';
    } else if (status) {
      query.status = status;
    }

    if (category) query.category = category;
    if (type) query.type = type;
    if (author) query.author = author;
    if (featured === 'true') query.isFeatured = true;

    if (tag) {
      const tagDoc = await Tag.findOne({ slug: tag });
      if (tagDoc) query.tags = tagDoc._id;
    }

    if (search) {
      query.$text = { $search: search };
    }

    const skip = (page - 1) * limit;
    const total = await Article.countDocuments(query);

    const articles = await Article.find(query)
      .populate('author', 'name avatar bio')
      .populate('category', 'name slug color')
      .populate('tags', 'name slug')
      .sort(search ? { score: { $meta: 'textScore' } } : { publishedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-content -revisions -seo')
      .lean();

    return NextResponse.json<ApiResponse>({
      success: true,
      data: articles,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error('Articles GET error:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Failed to fetch articles' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const token = getTokenFromRequest(req);
  if (!token) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  let user;
  try {
    user = verifyAccessToken(token);
  } catch {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Invalid token' }, { status: 401 });
  }

  if (user.role !== 'super_admin') {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Only Super Admin can create articles' }, { status: 403 });
  }

  try {
    await connectDB();
    const body = await req.json();

    const {
      title,
      subtitle,
      type,
      content = [],
      category,
      tags = [],
      excerpt,
      featuredImage,
      featuredImageAlt,
      featuredImageCaption,
      featuredImageOverlayName,
      featuredImageOverlayLocation,
      seo,
      hotelDetails,
      restaurantDetails,
      isFeatured,
      status = 'draft',
      scheduledAt,
    } = body;

    if (!title) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Title is required' }, { status: 400 });
    }

    if (!category) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Category is required' }, { status: 400 });
    }

    // Generate unique slug
    const baseSlug = generateSlug(title);
    const slug = await ensureUniqueSlug(baseSlug, Article);

    // Calculate reading time
    const readingTime = calculateReadingTime(content);

    const articleData: Record<string, unknown> = {
      title,
      subtitle,
      slug,
      type: type || 'story',
      status,
      excerpt,
      content,
      author: user.userId,
      category,
      tags,
      featuredImage,
      featuredImageAlt,
      featuredImageCaption,
      featuredImageOverlayName,
      featuredImageOverlayLocation,
      seo,
      hotelDetails,
      restaurantDetails,
      isFeatured: isFeatured || false,
      readingTime,
    };

    if (status === 'published') {
      articleData.publishedAt = new Date();
    }

    if (status === 'scheduled' && scheduledAt) {
      articleData.scheduledAt = new Date(scheduledAt);
    }

    const article = await Article.create(articleData);

    // Update category article count
    await Category.findByIdAndUpdate(category, { $inc: { articleCount: 1 } });

    // Update tag counts
    if (tags.length > 0) {
      await Tag.updateMany({ _id: { $in: tags } }, { $inc: { articleCount: 1 } });
    }

    await createAuditLog(user.userId, 'article.created', 'Article', article._id.toString(), title);

    // Purge affected pages on Vercel's CDN so the new article is visible immediately
    if (status === 'published') {
      const categoryDoc = await Category.findById(category).lean() as { slug?: string } | null;
      const categorySlug = categoryDoc?.slug || 'story';
      await revalidateArticlePages(article.slug as string, categorySlug, type || 'story');
    }

    return NextResponse.json<ApiResponse>(
      { success: true, data: article, message: 'Article created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Article create error:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Failed to create article' },
      { status: 500 }
    );
  }
}
