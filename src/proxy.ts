import NextAuth from 'next-auth';
import { NextResponse } from 'next/server';
import { authConfig } from '@/lib/auth/config';

/**
 * Next.js Edge Proxy (supersedes legacy middleware.ts in Next.js 16+).
 *
 * Responsibilities (in order):
 *   1. Generate a cryptographically random per-request nonce.
 *   2. Attach a strict, nonce-gated Content-Security-Policy to every response.
 *   3. Forward the nonce to Server Components via `x-nonce` so Next.js can
 *      apply it to its own inline bootstrap script — eliminating the need for
 *      `unsafe-inline` and `unsafe-eval` in script-src.
 *   4. Coarse route protection: redirect anonymous visitors away from /portal
 *      and /admin, and redirect logged-in visitors away from the login page.
 */

const { auth } = NextAuth(authConfig);

// ---------------------------------------------------------------------------
// Nonce helpers
// ---------------------------------------------------------------------------

/** 128-bit cryptographically random nonce, Base-64 encoded. */
function generateNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  // btoa(String.fromCharCode(...bytes)) is the Edge-runtime-safe equivalent of
  // Buffer.from(bytes).toString('base64'). Buffer is a Node.js API not
  // available in the Web Crypto environment that Next.js proxy runs in.
  return btoa(String.fromCharCode(...bytes));
}

/**
 * Builds a strict Content-Security-Policy.
 *
 * script-src: `nonce-{n}` + `strict-dynamic` removes the need for
 * `unsafe-inline` and `unsafe-eval` on scripts. strict-dynamic lets Next.js's
 * own bootstrap script load signed chunks dynamically without requiring each
 * chunk to carry its own nonce.
 *
 * style-src: keeps `unsafe-inline` because Next.js and Tailwind inject inline
 * styles at runtime that cannot currently be nonce-gated at build time.
 * CSS-based attacks are significantly less dangerous than script-based ones;
 * this is an accepted trade-off documented in the Next.js CSP guide.
 *
 * object-src / base-uri / form-action: defence-in-depth against plugin-based
 * injection, base-tag hijacking, and cross-origin form submissions.
 *
 * frame-ancestors 'none': redundant with X-Frame-Options: DENY in
 * next.config.ts, but belt-and-suspenders for browsers that prefer CSP.
 */
function buildCsp(nonce: string): string {
  const isDev = process.env.NODE_ENV !== 'production';
  const scriptSrc = isDev
    ? `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'unsafe-eval'`
    : `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`;

  return [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join('; ');
}

// ---------------------------------------------------------------------------
// Proxy
// ---------------------------------------------------------------------------

export default auth((req) => {
  const nonce = generateNonce();
  const csp = buildCsp(nonce);

  const { nextUrl } = req;
  const session = req.auth;
  const path = nextUrl.pathname;

  const isLogin = path === '/portal/login';
  const isProtected = path.startsWith('/portal') || path.startsWith('/admin');

  // ── Coarse auth routing ────────────────────────────────────────────────────
  // Server-side guards (requireActor / assertCapability in guards.ts) are the
  // real enforcement boundary. This proxy handles redirect UX only —
  // never trust it as a security gate.

  let response: NextResponse;

  if (isLogin && session) {
    // Already logged in → send to their home area.
    const home = session.user?.role === 'ADMIN' ? '/admin/overview' : '/portal';
    response = NextResponse.redirect(new URL(home, nextUrl));
  } else if (isProtected && !isLogin && !session) {
    // Anonymous visitor → login page, preserving intended destination.
    const login = new URL('/portal/login', nextUrl);
    login.searchParams.set('callbackUrl', path);
    response = NextResponse.redirect(login);
  } else if (path.startsWith('/admin') && session && session.user?.role !== 'ADMIN') {
    // Non-admin trying to reach admin area → portal home.
    response = NextResponse.redirect(new URL('/portal', nextUrl));
  } else {
    // Pass the nonce forward so Next.js applies it to its own inline scripts.
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set('x-nonce', nonce);
    response = NextResponse.next({ request: { headers: requestHeaders } });
  }

  // ── Security headers on every matched response ─────────────────────────────
  // CSP must be per-request (nonce changes every time), so it cannot live in
  // next.config.ts's static headers block — it lives here instead.
  response.headers.set('Content-Security-Policy', csp);
  // Prevents Adobe Flash/PDF and Silverlight from making cross-domain requests
  // using this site's cookies. Belt-and-suspenders alongside CSP.
  response.headers.set('X-Permitted-Cross-Domain-Policies', 'none');

  return response;
});

export const config = {
  // Run on every page route. Excludes Next.js internals and common static
  // file extensions so that nonce generation does not slow down asset delivery.
  matcher: [
    '/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
