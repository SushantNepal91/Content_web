export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import Media from '@/models/Media';
import { getTokenFromRequest } from '@/lib/auth/middleware';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { createAuditLog } from '@/lib/utils/audit';
import { ApiResponse } from '@/types';
import path from 'path';
import fs from 'fs/promises';

interface RouteParams {
  params: { id: string };
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
  const token = getTokenFromRequest(req);
  if (!token) return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });

  let user;
  try { user = verifyAccessToken(token); } catch {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Invalid token' }, { status: 401 });
  }

  try {
    await connectDB();
    const media = await Media.findById(params.id);

    if (!media) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Not found' }, { status: 404 });
    }

    // Delete physical files
    const uploadDir = path.join(process.cwd(), 'public');
    const filesToDelete = [media.url, media.thumbnailUrl, media.mediumUrl].filter(Boolean);

    for (const fileUrl of filesToDelete) {
      try {
        const filepath = path.join(uploadDir, fileUrl as string);
        await fs.unlink(filepath);
      } catch {}
    }

    await Media.findByIdAndDelete(params.id);
    await createAuditLog(user.userId, 'media.deleted', 'Media', params.id, media.originalName);

    return NextResponse.json<ApiResponse>({ success: true, message: 'File deleted' });
  } catch {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Delete failed' }, { status: 500 });
  }
}
