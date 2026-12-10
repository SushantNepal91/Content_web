export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import SiteSettings from '@/models/SiteSettings';
import { getTokenFromRequest } from '@/lib/auth/middleware';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { ApiResponse } from '@/types';

export async function GET(_req: NextRequest) {
  try {
    await connectDB();
    let settings = await SiteSettings.findOne().lean();
    if (!settings) {
      settings = await SiteSettings.create({
        siteName: process.env.NEXT_PUBLIC_SITE_NAME || 'Nepalese Food Critic',
        tagline: 'Stories worth checking in for.',
        description: 'A premium editorial platform for hotel and restaurant reviews.',
      });
    }
    return NextResponse.json<ApiResponse>({ success: true, data: settings });
  } catch {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const token = getTokenFromRequest(req);
  if (!token) return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });

  let user;
  try { user = verifyAccessToken(token); } catch {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Invalid token' }, { status: 401 });
  }

  if (user.role !== 'super_admin') {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Only Super Admin can update settings' }, { status: 403 });
  }

  try {
    await connectDB();
    const body = await req.json();

    const settings = await SiteSettings.findOneAndUpdate(
      {},
      { $set: body },
      { upsert: true, new: true }
    );

    return NextResponse.json<ApiResponse>({ success: true, data: settings, message: 'Settings updated' });
  } catch {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to update settings' }, { status: 500 });
  }
}
