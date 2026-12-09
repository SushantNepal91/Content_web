export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import Article from '@/models/Article';
import User from '@/models/User';
import Category from '@/models/Category';
import NewsletterSubscriber from '@/models/NewsletterSubscriber';
import { getTokenFromRequest } from '@/lib/auth/middleware';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { ApiResponse } from '@/types';

export async function GET(req: NextRequest) {
  const token = getTokenFromRequest(req);
  if (!token) return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });

  try {
    verifyAccessToken(token);
  } catch {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Invalid token' }, { status: 401 });
  }

  try {
    await connectDB();

    const [
      totalArticles,
      publishedArticles,
      draftArticles,
      scheduledArticles,
      inReviewArticles,
      totalUsers,
      totalCategories,
      totalSubscribers,
      popularArticles,
      recentArticles,
    ] = await Promise.all([
      Article.countDocuments(),
      Article.countDocuments({ status: 'published' }),
      Article.countDocuments({ status: 'draft' }),
      Article.countDocuments({ status: 'scheduled' }),
      Article.countDocuments({ status: 'in_review' }),
      User.countDocuments({ isActive: true }),
      Category.countDocuments({ isActive: true }),
      NewsletterSubscriber.countDocuments({ isActive: true }),
      Article.find({ status: 'published' })
        .sort({ viewCount: -1 })
        .limit(5)
        .select('title slug viewCount featuredImage category publishedAt')
        .populate('category', 'name slug')
        .lean(),
      Article.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select('title slug status createdAt author category')
        .populate('author', 'name')
        .populate('category', 'name slug')
        .lean(),
    ]);

    return NextResponse.json<ApiResponse>({
      success: true,
      data: {
        articles: {
          total: totalArticles,
          published: publishedArticles,
          draft: draftArticles,
          scheduled: scheduledArticles,
          inReview: inReviewArticles,
        },
        users: totalUsers,
        categories: totalCategories,
        subscribers: totalSubscribers,
        popularArticles,
        recentArticles,
      },
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to fetch analytics' }, { status: 500 });
  }
}
