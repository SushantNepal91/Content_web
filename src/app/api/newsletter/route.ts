export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import NewsletterSubscriber from '@/models/NewsletterSubscriber';
import { ApiResponse } from '@/types';

// RFC 5321 max email length is 254 characters
const MAX_EMAIL_LENGTH = 254;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Invalid request body' }, { status: 400 });
    }

    const { email } = body as Record<string, unknown>;

    if (!email || typeof email !== 'string') {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Email is required' }, { status: 400 });
    }

    const trimmed = email.trim().toLowerCase();

    if (trimmed.length > MAX_EMAIL_LENGTH || !EMAIL_REGEX.test(trimmed)) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Valid email is required' }, { status: 400 });
    }

    const existing = await NewsletterSubscriber.findOne({ email: trimmed });
    if (existing) {
      if (existing.isActive) {
        return NextResponse.json<ApiResponse>({ success: true, message: 'Already subscribed!' });
      }
      await NewsletterSubscriber.findByIdAndUpdate(existing._id, { isActive: true });
      return NextResponse.json<ApiResponse>({ success: true, message: "You've been resubscribed. Welcome back!" });
    }

    await NewsletterSubscriber.create({ email: trimmed });
    return NextResponse.json<ApiResponse>({ success: true, message: 'Thank you for subscribing!' }, { status: 201 });
  } catch (error) {
    console.error('Newsletter subscribe error:', error);
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to subscribe' }, { status: 500 });
  }
}
