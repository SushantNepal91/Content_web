import { NextRequest, NextResponse } from 'next/server';

// ---------------------------------------------------------------------------
// Simple in-process rate limiter (no external dependency).
// Uses a sliding-window counter per IP per route bucket.
// For multi-instance deployments replace this with Upstash Redis rate limiting.
// ---------------------------------------------------------------------------

interface RateLimitEntry {
  count: number;
  windowStart: number;
}

const store = new Map<string, RateLimitEntry>();

// Clean up stale entries every 5 minutes to prevent memory growth
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store.entries()) {
      if (now - entry.windowStart > 10 * 60 * 1000) store.delete(key);
    }
  }, 5 * 60 * 1000);
}

function getIp(req: NextRequest): string {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    req.headers.get('x-real-ip') ||
    'unknown'
  );
}

/**
 * Returns a 429 response if the IP has exceeded `max` requests
 * within `windowMs` milliseconds for the given `bucket` key.
 */
function rateLimit(
  req: NextRequest,
  bucket: string,
  max: number,
  windowMs: number
): NextResponse | null {
  const ip = getIp(req);
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || now - entry.windowStart > windowMs) {
    store.set(key, { count: 1, windowStart: now });
    return null;
  }

  entry.count += 1;

  if (entry.count > max) {
    const retryAfter = Math.ceil((entry.windowStart + windowMs - now) / 1000);
    return NextResponse.json(
      { success: false, error: 'Too many requests. Please try again later.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(retryAfter),
          'X-RateLimit-Limit': String(max),
          'X-RateLimit-Remaining': '0',
        },
      }
    );
  }

  return null;
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // --- Rate limiting ---

  // Login: 10 attempts per 15 minutes per IP
  if (pathname === '/api/auth/login' && req.method === 'POST') {
    const limited = rateLimit(req, 'login', 10, 15 * 60 * 1000);
    if (limited) return limited;
  }

  // Newsletter: 5 subscriptions per hour per IP
  if (pathname === '/api/newsletter' && req.method === 'POST') {
    const limited = rateLimit(req, 'newsletter', 5, 60 * 60 * 1000);
    if (limited) return limited;
  }

  // Comments: 20 per hour per IP
  if (pathname.startsWith('/api/articles/') && pathname.endsWith('/comments') && req.method === 'POST') {
    const limited = rateLimit(req, 'comments', 20, 60 * 60 * 1000);
    if (limited) return limited;
  }

  // Media upload: 30 per hour per IP
  if (pathname === '/api/media' && req.method === 'POST') {
    const limited = rateLimit(req, 'media-upload', 30, 60 * 60 * 1000);
    if (limited) return limited;
  }

  // General API: 300 requests per minute per IP (broad abuse guard)
  if (pathname.startsWith('/api/')) {
    const limited = rateLimit(req, 'api-general', 300, 60 * 1000);
    if (limited) return limited;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/api/:path*'],
};
