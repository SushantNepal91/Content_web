export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import User from '@/models/User';
import { getTokenFromRequest } from '@/lib/auth/middleware';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { createAuditLog } from '@/lib/utils/audit';
import { ApiResponse } from '@/types';

export async function GET(req: NextRequest) {
  const token = getTokenFromRequest(req);
  if (!token) return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });

  let user;
  try { user = verifyAccessToken(token); } catch {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Invalid token' }, { status: 401 });
  }

  if (user.role !== 'super_admin') {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Insufficient permissions' }, { status: 403 });
  }

  try {
    await connectDB();
    const users = await User.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json<ApiResponse>({ success: true, data: users });
  } catch {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to fetch users' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const token = getTokenFromRequest(req);
  if (!token) return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });

  let currentUser;
  try { currentUser = verifyAccessToken(token); } catch {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Invalid token' }, { status: 401 });
  }

  if (currentUser.role !== 'super_admin') {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Only Super Admin can create users' }, { status: 403 });
  }

  try {
    await connectDB();
    const body = await req.json();
    const { name, email, password, role, bio, avatar, website, instagram } = body;

    if (!name || !email || !password) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Name, email and password are required' }, { status: 400 });
    }

    if (!['admin', 'super_admin'].includes(role)) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Invalid role' }, { status: 400 });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Email already in use' }, { status: 409 });
    }

    const normalizedInstagram = instagram
      ? (String(instagram).startsWith('http') ? String(instagram) : `https://instagram.com/${String(instagram).replace(/^@/, '').replace(/^instagram\.com\/?/, '')}`)
      : undefined;
    const newUser = await User.create({ name, email, password, role, bio, avatar, website, socialLinks: { instagram: normalizedInstagram } });
    const newUserId = (newUser._id as unknown as { toString(): string }).toString();
    await createAuditLog(currentUser.userId, 'user.created', 'User', newUserId, `Created ${role}: ${email}`);

    return NextResponse.json<ApiResponse>({
      success: true,
      data: newUser.toJSON(),
      message: 'User created successfully',
    }, { status: 201 });
  } catch (error) {
    console.error('User create error:', error);
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to create user' }, { status: 500 });
  }
}
