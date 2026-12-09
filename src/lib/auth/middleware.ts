import { NextRequest, NextResponse } from 'next/server';
import { verifyAccessToken } from './jwt';
import { AuthTokenPayload, UserRole } from '@/types';
import { ApiResponse } from '@/types';

export function getTokenFromRequest(req: NextRequest): string | null {
  // Check Authorization header
  const authHeader = req.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  // Check cookie
  const cookieToken = req.cookies.get('access_token')?.value;
  if (cookieToken) return cookieToken;

  return null;
}

export function requireAuth(
  handler: (req: NextRequest, user: AuthTokenPayload) => Promise<NextResponse>,
  allowedRoles?: UserRole[]
) {
  return async (req: NextRequest): Promise<NextResponse> => {
    const token = getTokenFromRequest(req);

    if (!token) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    try {
      const user = verifyAccessToken(token);

      if (allowedRoles && !allowedRoles.includes(user.role)) {
        return NextResponse.json<ApiResponse>(
          { success: false, error: 'Insufficient permissions' },
          { status: 403 }
        );
      }

      return handler(req, user);
    } catch {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Invalid or expired token' },
        { status: 401 }
      );
    }
  };
}

export function isSuperAdmin(user: AuthTokenPayload): boolean {
  return user.role === 'super_admin';
}

export function isAdmin(user: AuthTokenPayload): boolean {
  return user.role === 'admin' || user.role === 'super_admin';
}
