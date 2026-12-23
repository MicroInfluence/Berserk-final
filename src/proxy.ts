import { NextRequest, NextResponse } from "next/server";

const BLOCKED_PROBE_PATTERNS = [
  /^\/\.git/i,
  /^\/\.env/i,
  /^\/\.npmrc/i,
  /^\/\.bash_history/i,
  /^\/secrets\.json$/i,
  /^\/config\.php$/i,
  /^\/wp-/i,
  /^\/storage\/logs/i,
  /\.(sql|bak|zip|tar\.gz|tgz)$/i,
];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  for (const pattern of BLOCKED_PROBE_PATTERNS) {
    if (pattern.test(pathname)) {
      return new NextResponse("Not Found", {
        status: 404,
        headers: {
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "no-store",
        },
      });
    }
  }

  const response = NextResponse.next();
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
