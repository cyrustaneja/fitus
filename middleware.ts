import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// ─── Route Classification ─────────────────────────────────────────────────────

/** Public routes that never require authentication */
const PUBLIC_ROUTES = new Set([
  '/',
  '/login',
  '/signup',
  '/privacy',
  '/terms',
  '/onboarding',
]);

/** API routes that must be authenticated */
const PROTECTED_API_PREFIX = '/api/';

/** API routes explicitly excluded from auth (e.g. health checks) */
const PUBLIC_API_ROUTES = new Set([
  '/api/health',
  '/api/auth/register',
]);

// ─── Middleware ───────────────────────────────────────────────────────────────

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ── Skip static assets, Next.js internals ──────────────────────────────────
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    pathname.startsWith('/manifest') ||
    pathname.startsWith('/icons') ||
    pathname.endsWith('.png') ||
    pathname.endsWith('.ico') ||
    pathname.endsWith('.svg') ||
    pathname.endsWith('.webmanifest')
  ) {
    return NextResponse.next();
  }

  // ── Build a response we can mutate (for cookie refresh) ───────────────────
  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  // ── Create Supabase server client ──────────────────────────────────────────
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // If Supabase is not configured (local dev without .env), pass through
  if (!supabaseUrl || !supabaseKey) {
    return response;
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: any }>) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // ── Refresh session (extends token TTL) ───────────────────────────────────
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (pathname.startsWith(PROTECTED_API_PREFIX)) {
    if (!PUBLIC_API_ROUTES.has(pathname)) {
      if (!user) {
        return NextResponse.json(
          { error: 'Unauthorized. Authentication required.' },
          { status: 401 }
        );
      }
      // Attach user_id to request headers for API routes (prevents header injection)
      response.headers.set('x-user-id', user.id);
    }
    return response;
  }

  // ── Protect page routes ───────────────────────────────────────────────────
  const isPublicRoute = PUBLIC_ROUTES.has(pathname);
  if (!user && !isPublicRoute) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirectTo', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

// ─── Matcher: run middleware on all routes except static files ────────────────
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
