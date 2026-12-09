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
import { v4 as uuidv4 } from 'uuid';

// Ensure upload directory exists
const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');

async function ensureDir(dir: string) {
  try {
    await fs.mkdir(dir, { recursive: true });
  } catch {}
}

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
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '24');
    const search = searchParams.get('search');

    const query: Record<string, unknown> = {};
    if (search) query.$text = { $search: search };

    const total = await Media.countDocuments(query);
    const media = await Media.find(query)
      .populate('uploadedBy', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    return NextResponse.json<ApiResponse>({
      success: true,
      data: media,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    });
  } catch {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to fetch media' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const token = getTokenFromRequest(req);
  if (!token) return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });

  let user;
  try { user = verifyAccessToken(token); } catch {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Invalid token' }, { status: 401 });
  }

  try {
    await connectDB();
    await ensureDir(UPLOAD_DIR);

    const formData = await req.formData();
    const files = formData.getAll('files') as File[];
    const alt = formData.get('alt') as string;
    const caption = formData.get('caption') as string;

    if (!files || files.length === 0) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'No files provided' }, { status: 400 });
    }

    const uploadedMedia = [];

    for (const file of files) {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
      if (!allowedTypes.includes(file.type)) {
        continue;
      }

      const maxSize = 10 * 1024 * 1024; // 10MB
      if (file.size > maxSize) continue;

      const ext = path.extname(file.name).toLowerCase();
      const filename = `${uuidv4()}${ext}`;
      const filepath = path.join(UPLOAD_DIR, filename);

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      await fs.writeFile(filepath, buffer);

      const url = `/uploads/${filename}`;

      // Try to get image dimensions using sharp if available
      let width: number | undefined;
      let height: number | undefined;
      let thumbnailUrl: string | undefined;
      let mediumUrl: string | undefined;

      try {
        const sharp = (await import('sharp')).default;
        const image = sharp(buffer);
        const metadata = await image.metadata();
        width = metadata.width;
        height = metadata.height;

        // Generate thumbnail (300px)
        const thumbFilename = `thumb_${filename}`;
        await image.resize(300, 200, { fit: 'cover' }).toFile(path.join(UPLOAD_DIR, thumbFilename));
        thumbnailUrl = `/uploads/${thumbFilename}`;

        // Generate medium (800px)
        const medFilename = `medium_${filename}`;
        await image.resize(800).toFile(path.join(UPLOAD_DIR, medFilename));
        mediumUrl = `/uploads/${medFilename}`;
      } catch {}

      const mediaDoc = await Media.create({
        filename,
        originalName: file.name,
        mimeType: file.type,
        size: file.size,
        url,
        thumbnailUrl,
        mediumUrl,
        width,
        height,
        alt: alt || '',
        caption: caption || '',
        uploadedBy: user.userId,
      });

      uploadedMedia.push(mediaDoc);
    }

    await createAuditLog(user.userId, 'media.uploaded', 'Media', undefined, `${uploadedMedia.length} file(s) uploaded`);

    return NextResponse.json<ApiResponse>({
      success: true,
      data: uploadedMedia,
      message: `${uploadedMedia.length} file(s) uploaded successfully`,
    }, { status: 201 });
  } catch (error) {
    console.error('Media upload error:', error);
    return NextResponse.json<ApiResponse>({ success: false, error: 'Upload failed' }, { status: 500 });
  }
}
