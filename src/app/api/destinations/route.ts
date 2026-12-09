export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import Article from '@/models/Article';

export async function GET() {
  try {
    const articles = await Article.find({
      status: 'published',
      $or: [ { 'location.lat': { $exists: true } }, { placeDetails: { $exists: true } } ],
    }).select('title slug featuredImage featuredImageAlt location placeDetails category').limit(500).lean();

    return NextResponse.json({ success: true, data: articles });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || String(err) }, { status: 500 });
  }
}
