export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import Article from '@/models/Article';

export async function POST(req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    await connectDB();
    const { slug } = params;
    const { type } = await req.json();
    if (!['likes', 'loves', 'useful'].includes(type)) {
      return NextResponse.json({ success: false, error: 'Invalid reaction type' }, { status: 400 });
    }

    const article = await Article.findOne({ slug });
    if (!article) return NextResponse.json({ success: false, error: 'Article not found' }, { status: 404 });

    article.reactions = article.reactions || { likes: 0, loves: 0, useful: 0 };
    (article.reactions as any)[type] = ((article.reactions as any)[type] || 0) + 1;
    await article.save();

    return NextResponse.json({ success: true, data: article.reactions });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ success: false, error: 'Failed to register reaction' }, { status: 500 });
  }
}
