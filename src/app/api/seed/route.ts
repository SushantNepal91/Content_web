export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import User from '@/models/User';
import Category from '@/models/Category';
import SiteSettings from '@/models/SiteSettings';
import { ApiResponse } from '@/types';

// Only allow seeding in development
export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Not allowed in production' }, { status: 403 });
  }

  try {
    await connectDB();

    // Create super admin if not exists
    const existingSuperAdmin = await User.findOne({ role: 'super_admin' });
    if (!existingSuperAdmin) {
      await User.create({
        name: 'Super Admin',
        email: 'admin@palatejournal.com',
        password: 'Admin@123456',
        role: 'super_admin',
        bio: 'Platform administrator and lead editor.',
        isActive: true,
      });
    }

    // Create default categories
    const categories = [
      { name: 'Hotels', slug: 'hotels', description: 'Luxury and boutique hotel reviews', color: '#C9A84C' },
      { name: 'Restaurants', slug: 'restaurants', description: 'Fine dining and restaurant experiences', color: '#C4704A' },
      { name: 'Cafés', slug: 'cafes', description: 'Coffee shops and café culture', color: '#8C7B6B' },
      { name: 'Food & Drink', slug: 'food-drink', description: 'Culinary explorations and beverage culture', color: '#7D3B4E' },
      { name: 'Destinations', slug: 'destinations', description: 'Travel destinations and city guides', color: '#3D3D3D' },
      { name: 'Stories', slug: 'stories', description: 'Hospitality stories and editorial features', color: '#B5A898' },
      { name: 'Travel', slug: 'travel', description: 'Travel experiences and journeys', color: '#C4704A' },
    ];

    for (const cat of categories) {
      await Category.findOneAndUpdate(
        { slug: cat.slug },
        { $setOnInsert: cat },
        { upsert: true }
      );
    }

    // Create default site settings
    await SiteSettings.findOneAndUpdate(
      {},
      {
        $setOnInsert: {
          siteName: 'The Palate Journal',
          tagline: 'Stories worth checking in for.',
          description: 'A premium editorial platform for hotel and restaurant reviews, travel stories, and culinary experiences.',
          socialLinks: {
            instagram: 'https://instagram.com/palatejournal',
            twitter: 'https://twitter.com/palatejournal',
          },
          contactEmail: 'hello@palatejournal.com',
        },
      },
      { upsert: true }
    );

    return NextResponse.json<ApiResponse>({
      success: true,
      message: 'Database seeded successfully. Check your .env.local for admin credentials.',
    });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json<ApiResponse>({ success: false, error: 'Seed failed' }, { status: 500 });
  }
}
