export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongoose';

export async function GET() {
  const start = Date.now();
  const result: Record<string, any> = { uptime: process.uptime() };

  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
      result.mongo = 'ok';
    } catch (err) {
      result.mongo = 'error';
      result.mongoError = String(err);
    }
  } else {
    result.mongo = 'not-configured';
  }

  result.response_ms = Date.now() - start;

  return NextResponse.json({ status: 'ok', checks: result });
}
