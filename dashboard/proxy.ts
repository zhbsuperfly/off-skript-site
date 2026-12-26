import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const REALM = 'Basic realm="Offskript back office", charset="UTF-8"';

const unauthorized = () =>
  new NextResponse("Authentication required.", {
    status: 401,
    headers: { "WWW-Authenticate": REALM },
  });

const passwordsMatch = (given: string, expected: string) => {
  const left = Buffer.from(given);
  const right = Buffer.from(expected);
  if (left.length !== right.length) {
    timingSafeEqual(right, right);
    return false;
  }
  return timingSafeEqual(left, right);
};

export function proxy(request: NextRequest) {
  const password = process.env.DASHBOARD_PASSWORD?.trim() ?? "";
  const user = process.env.DASHBOARD_USER?.trim() || "offskript";
  const isProd =
    process.env.NODE_ENV === "production" || process.env.VERCEL === "1";

  if (!password) {
    if (isProd) {
      return new NextResponse(
        "Dashboard password is not configured. Set DASHBOARD_PASSWORD in Vercel.",
        { status: 503 },
      );
    }
    return NextResponse.next();
  }

  const header = request.headers.get("authorization");
  if (!header?.startsWith("Basic ")) {
    return unauthorized();
  }

  try {
    const decoded = atob(header.slice(6));
    const split = decoded.indexOf(":");
    const givenUser = split === -1 ? decoded : decoded.slice(0, split);
    const givenPassword = split === -1 ? "" : decoded.slice(split + 1);
    if (givenUser === user && passwordsMatch(givenPassword, password)) {
      return NextResponse.next();
    }
  } catch {
    return unauthorized();
  }

  return unauthorized();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
