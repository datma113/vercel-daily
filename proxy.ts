import { NextResponse, type NextRequest } from "next/server";
import { SUBSCRIPTION_COOKIE, isValidToken } from "@/lib/subscription-token";

/**
 * Optimistic access check for article pages.
 *
 * Proxy runs before rendering, so it is the cheap place to reject a malformed
 * or tampered subscription cookie: the cookie is dropped from the request (so
 * the page renders the paywalled view) and cleared in the browser.
 *
 * It deliberately does NOT call the subscription API — Proxy isn't meant for
 * slow data fetching. The authoritative check is `isSubscribed()` in the Data
 * Access Layer, which verifies the token with the API right next to the
 * content it protects.
 */
export function proxy(request: NextRequest) {
  const token = request.cookies.get(SUBSCRIPTION_COOKIE)?.value;

  if (token === undefined || isValidToken(token)) {
    return NextResponse.next();
  }

  // Deleting from request.cookies rewrites the forwarded Cookie header.
  request.cookies.delete(SUBSCRIPTION_COOKIE);
  const response = NextResponse.next({ request: { headers: request.headers } });
  response.cookies.delete(SUBSCRIPTION_COOKIE);
  return response;
}

export const config = {
  // Must be a static literal: Next.js analyses it at build time.
  matcher: "/articles/:path*",
};
