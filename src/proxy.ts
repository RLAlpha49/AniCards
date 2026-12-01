import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { buildCSPHeader, buildReportOnlyCSPHeader } from "@/lib/csp-config";

/**
 * Generates a cryptographically secure random nonce for CSP
 *
 * The nonce is 16 bytes (128 bits) of random data, base64 encoded.
 * A new nonce is generated for each request to prevent replay attacks.
 *
 * @returns A base64-encoded random nonce string
 * @source
 */
function generateNonce(): string {
  // Use Web Crypto API which is available in the Node.js runtime
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  // Convert to base64 manually for runtime compatibility
  return btoa(String.fromCodePoint(...array));
}

/**
 * Next.js Proxy for CSP injection
 *
 * This proxy generates a unique cryptographic nonce for each request, builds
 * the Content Security Policy header from it, and passes the nonce to the
 * React tree so inline scripts can be authorised.
 *
 * Security Benefits:
 * - Prevents XSS attacks by only allowing scripts with valid nonces
 * - Blocks unauthorized resource loading from untrusted sources
 * - Prevents clickjacking via frame-ancestors directive
 * - Automatically upgrades HTTP to HTTPS
 *
 * @param request - The incoming Next.js request
 * @returns Response with CSP headers
 *
 * @see lib/csp-config.ts for CSP directive configuration
 * @see docs/SECURITY.md for comprehensive security documentation
 * @source
 */
export function proxy(request: NextRequest) {
  // Generate a unique nonce for this request
  const nonce = generateNonce();

  // Build the CSP header with the nonce
  const cspHeader = buildCSPHeader(nonce);

  // Create response with CSP headers and forward the nonce in request headers
  const forwardedHeaders = new Headers(request.headers);
  forwardedHeaders.set("x-nonce", nonce);
  // Next.js reads the nonce from the *request* Content-Security-Policy header
  // and applies it to the scripts it injects. Without this, its bootstrap
  // scripts carry no nonce and a strict policy would block them.
  forwardedHeaders.set("Content-Security-Policy", cspHeader);
  const response = NextResponse.next({
    request: {
      headers: forwardedHeaders,
    },
  });

  // Enforce the policy. Next.js reads the nonce from the forwarded request
  // header and stamps it onto the scripts it injects, so a strict `script-src`
  // does not block the framework's own bootstrap code.
  response.headers.set("Content-Security-Policy", cspHeader);

  // Report violations too, so a regression in the policy still produces
  // browser reports without weakening enforcement.
  response.headers.set(
    "Content-Security-Policy-Report-Only",
    buildReportOnlyCSPHeader(nonce),
  );

  // Store nonce in custom header for access by Server Components
  // This allows layout.tsx and other components to retrieve the nonce
  response.headers.set("x-nonce", nonce);

  return response;
}

/**
 * Proxy configuration
 *
 * The proxy exists to give HTML documents a per-request CSP nonce. A response
 * that carries no HTML cannot execute a script, so running the proxy for it
 * only spends CPU: generating a nonce, assembling two policy strings, and
 * copying every request header into a forwarded request.
 *
 * Card views are the busiest path in the app (hundreds per day), and each one
 * is matched here today because the public alias `/card.svg` is rewritten to
 * `/api/card` only *after* the proxy has run. The same is true of the other
 * bare aliases on the API host. All of them answer SVG or JSON, so they are
 * excluded by name below.
 *
 * Runs on all HTML routes except:
 * - api and the bare API aliases (`/card.svg`, `/get-user`, ...)
 * - the retired `/StatCards/...` notice, which serves a fixed SVG
 * - `sitemap.xml` and `robots.txt`, which serve XML and text
 * - Static files (_next/static), image optimisation (_next/image), favicon
 *
 * @source
 */
export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon\\.ico|sitemap\\.xml|robots\\.txt|StatCards|card\\.svg|anilist|convert|cron|get-cards|get-user|store-cards|store-users).*)",
  ],
};
