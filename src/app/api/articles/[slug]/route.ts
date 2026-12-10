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
import { parseLatLngFromGoogleMapsLink } from '@/utils/geo';
import { revalidateArticlePages } from '@/lib/utils/revalidate';

interface RouteParams {
  params: { slug: string };
}

type MongoDoc = { _id: { toString(): string }; [key: string]: unknown };

type DeleteArticleDoc = {
  _id: { toString(): string };
  title: string;
  slug: string;
  type: string;
  category: { _id?: string; slug?: string } | string;
  tags?: Array<{ toString(): string } | string>;
};

export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    await connectDB();
    const { slug } = params;

    const token = getTokenFromRequest(req);
    let isAuthenticated = false;
    if (token) {
      try {
        verifyAccessToken(token);
        isAuthenticated = true;
      } catch {}
    }

    const query: Record<string, unknown> = { slug };
    if (!isAuthenticated) {
      query.status = 'published';
    }

    const article = await Article.findOne(query)
      .populate('author', 'name avatar bio website socialLinks')
      .populate('category', 'name slug color description')
      .populate('tags', 'name slug')
      .populate('relatedArticles', 'title slug featuredImage excerpt publishedAt category')
      .lean();

    if (!article) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Article not found' },
        { status: 404 }
      );
    }

    const doc = article as unknown as MongoDoc;
    // Increment view count (fire and forget)
    Article.findByIdAndUpdate(doc._id.toString(), { $inc: { viewCount: 1 } }).exec();

    return NextResponse.json<ApiResponse>({ success: true, data: article });
  } catch (error) {
    console.error('Article GET error:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Failed to fetch article' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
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

  try {
    await connectDB();
    const { slug } = params;

    const article = await Article.findOne({ slug });
    if (!article) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Article not found' }, { status: 404 });
    }

    const articleId = (article._id as unknown as { toString(): string }).toString();
    const body = await req.json();

    // Admin can only update status (approve/reject/request changes)
    if (user.role === 'admin') {
      const allowedAdminActions = ['in_review', 'approved', 'changes_requested', 'archived'];
      if (body.status && !allowedAdminActions.includes(body.status)) {
        return NextResponse.json<ApiResponse>(
          { success: false, error: 'Admin cannot perform this status change' },
          { status: 403 }
        );
      }

      const updateData: Record<string, unknown> = {};
      if (body.status) {
        updateData.status = body.status;
        updateData.reviewedBy = user.userId;
      }
      if (body.reviewNotes) updateData.reviewNotes = body.reviewNotes;

      const updated = await Article.findByIdAndUpdate(articleId, updateData, { new: true });
      return NextResponse.json<ApiResponse>({ success: true, data: updated, message: 'Article updated' });
    }

    // Super admin has full edit access
    const {
      title,
      subtitle,
      content,
      type,
      status,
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
      featuredOrder,
      scheduledAt,
      relatedArticles,
      category,
      tags,
      reviewNotes,
    } = body;

    // Save current content as revision
    const revision = {
      content: article.content,
      editedBy: user.userId,
      editedAt: new Date(),
      note: `Edited by ${user.email}`,
    };

    const updateData: Record<string, unknown> = { $push: { revisions: revision } };
    const setData: Record<string, unknown> = {};

    if (title) {
      setData.title = title;
      // Only regenerate the slug when the title actually changed AND
      // the article has never been published (draft/in_review/etc.).
      // Never touch the slug when publishing — that would corrupt the URL.
      const isBeingPublished = status === 'published';
      const wasAlreadyPublished = article.status === 'published';
      if (
        title !== article.title &&
        !isBeingPublished &&
        !wasAlreadyPublished
      ) {
        const baseSlug = generateSlug(title);
        setData.slug = await ensureUniqueSlug(baseSlug, Article, articleId);
      }
    }

    if (subtitle !== undefined) setData.subtitle = subtitle;
    if (content !== undefined) {
      setData.content = content;
      setData.readingTime = calculateReadingTime(content);
    }
    if (type) setData.type = type;
    if (excerpt !== undefined) setData.excerpt = excerpt;
    if (featuredImage !== undefined) setData.featuredImage = featuredImage;
    if (featuredImageAlt !== undefined) setData.featuredImageAlt = featuredImageAlt;
    if (featuredImageCaption !== undefined) setData.featuredImageCaption = featuredImageCaption;
    if (featuredImageOverlayName !== undefined) setData.featuredImageOverlayName = featuredImageOverlayName;
    if (featuredImageOverlayLocation !== undefined) setData.featuredImageOverlayLocation = featuredImageOverlayLocation;
    if (seo !== undefined) setData.seo = seo;
    if (hotelDetails !== undefined) setData.hotelDetails = hotelDetails;
    if (restaurantDetails !== undefined) setData.restaurantDetails = restaurantDetails;
    if (isFeatured !== undefined) setData.isFeatured = isFeatured;
    if (featuredOrder !== undefined) setData.featuredOrder = featuredOrder;
    if (relatedArticles !== undefined) setData.relatedArticles = relatedArticles;
    if (reviewNotes !== undefined) setData.reviewNotes = reviewNotes;

    if (status) {
      setData.status = status;
      if (status === 'published' && !article.publishedAt) {
        setData.publishedAt = new Date();
      }
      if (status === 'scheduled' && scheduledAt) {
        setData.scheduledAt = new Date(scheduledAt);
      }
    }

    // Handle category change
    const articleCategoryId = (article.category as unknown as { toString(): string })?.toString();
    if (category && category !== articleCategoryId) {
      setData.category = category;
      await Category.findByIdAndUpdate(articleCategoryId, { $inc: { articleCount: -1 } });
      await Category.findByIdAndUpdate(category, { $inc: { articleCount: 1 } });
    }

    // Handle tag changes
    if (tags !== undefined) {
      const oldTags = (article.tags as unknown[]).map((t) =>
        typeof t === 'object' && t !== null ? (t as { toString(): string }).toString() : String(t)
      );
      const newTags = tags as string[];
      const removedTags = oldTags.filter((t) => !newTags.includes(t));
      const addedTags = newTags.filter((t) => !oldTags.includes(t));

      if (removedTags.length) await Tag.updateMany({ _id: { $in: removedTags } }, { $inc: { articleCount: -1 } });
      if (addedTags.length) await Tag.updateMany({ _id: { $in: addedTags } }, { $inc: { articleCount: 1 } });
      setData.tags = tags;
    }

    updateData.$set = setData;

    const updated = await Article.findByIdAndUpdate(articleId, updateData, { new: true })
      .populate('author', 'name avatar')
      .populate('category', 'name slug')
      .populate('tags', 'name slug');

    // Enqueue a background in-process job to refresh cached placeDetails (non-blocking)
    try {
      const { enqueuePlaceCache } = await import('@/lib/places/queue');
      enqueuePlaceCache(articleId);
    } catch (e) {
      console.error('Failed to enqueue place cache job', e);
    }

    await createAuditLog(user.userId, 'article.updated', 'Article', articleId, title || article.title);

    // Purge affected pages so changes are visible immediately on Vercel
    const catSlug = (updated?.category as unknown as { slug?: string })?.slug
      || (article.category as unknown as { slug?: string })?.slug
      || 'story';
    const artType = (updated?.type as string) || (article.type as string) || 'story';
    await revalidateArticlePages(
      (updated?.slug as string) || (article.slug as string),
      catSlug,
      artType
    );

    return NextResponse.json<ApiResponse>({ success: true, data: updated, message: 'Article updated successfully' });
  } catch (error) {
    console.error('Article PUT error:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Failed to update article' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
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
    return NextResponse.json<ApiResponse>({ success: false, error: 'Only Super Admin can delete articles' }, { status: 403 });
  }

  try {
    await connectDB();
    const { slug } = params;

    const articleResult = await Article.findOne({ slug }).populate('category', 'slug').lean();
    if (!articleResult) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Article not found' }, { status: 404 });
    }
    const article = articleResult as unknown as DeleteArticleDoc;

    const articleId = article._id.toString();
    await Article.findByIdAndDelete(articleId);

    const categoryObj = article.category as unknown as { _id?: string; slug?: string } | string;
    const catId = typeof categoryObj === 'object' ? categoryObj._id : categoryObj;
    await Category.findByIdAndUpdate(catId, { $inc: { articleCount: -1 } });
    if (article.tags?.length) {
      await Tag.updateMany({ _id: { $in: article.tags } }, { $inc: { articleCount: -1 } });
    }

    await createAuditLog(user.userId, 'article.deleted', 'Article', articleId, article.title as string);

    // Purge all pages that referenced this article
    const catSlug = (article.category as unknown as { slug?: string })?.slug || 'story';
    await revalidateArticlePages(article.slug as string, catSlug, article.type as string);

    return NextResponse.json<ApiResponse>({ success: true, message: 'Article deleted' });
  } catch (error) {
    console.error('Article DELETE error:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Failed to delete article' },
      { status: 500 }
    );
  }
}
