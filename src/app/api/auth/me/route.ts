export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import User from '@/models/User';
import { getTokenFromRequest } from '@/lib/auth/middleware';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { ApiResponse } from '@/types';

export async function GET(req: NextRequest) {
  const token = getTokenFromRequest(req);

  if (!token) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Not authenticated' },
      { status: 401 }
    );
  }

  try {
    const payload = verifyAccessToken(token);
    await connectDB();

    const user = await User.findById(payload.userId);
    if (!user || !user.isActive) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: { user: user.toJSON() },
    });
  } catch {
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Invalid token' },
      { status: 401 }
    );
  }
}
