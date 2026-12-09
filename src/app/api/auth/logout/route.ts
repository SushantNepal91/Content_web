export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { ApiResponse } from '@/types';

export async function POST(_req: NextRequest) {
  const response = NextResponse.json<ApiResponse>({
    success: true,
    message: 'Logged out successfully',
  });

  response.cookies.delete('access_token');
  response.cookies.delete('refresh_token');

  return response;
}
