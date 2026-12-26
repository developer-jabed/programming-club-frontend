import jwt, { JwtPayload } from "jsonwebtoken";
import { parseCookie } from "cookie";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  getDefaultDashboardRoute,
  getRouteOwner,
  getUserDashboardRoute,
  isAuthRoute,
  UserRole,
} from "./lib/auth-utils";

const BACKEND_API_URL =
  process.env.NEXT_PUBLIC_BASE_API_URL || "http://localhost:5000/api/v1";

type NewCookie = { name: string; value: string; maxAge: number };

function getRole(token?: string): UserRole | null {
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as JwtPayload;
    return typeof decoded === "string" || !decoded.role
      ? null
      : (decoded.role as UserRole);
  } catch {
    return null;
  }
}

// "rejected" means the token is bad. "unavailable" means try again later.
async function refreshTokens(
  request: NextRequest,
  refreshToken: string
): Promise<NewCookie[] | "rejected" | "unavailable"> {
  const headers: Record<string, string> = {
    Cookie: `refreshToken=${refreshToken}`,
  };
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim();
  const secret = process.env.INTERNAL_API_SECRET;
  if (ip && secret) {
    headers["x-client-ip"] = ip;
    headers["x-internal-secret"] = secret;
  }

  try {
    const response = await fetch(`${BACKEND_API_URL}/auth/refresh-token`, {
      method: "POST",
      headers,
      cache: "no-store",
    });

    if (response.status === 401 || response.status === 403) return "rejected";
    if (!response.ok) {
      console.error(
        "[proxy] refresh failed",
        response.status,
        response.headers.get("x-render-routing")
      );
      return "unavailable";
    }

    const cookies: NewCookie[] = [];
    for (const header of response.headers.getSetCookie()) {
      const parsed = parseCookie(header);
      for (const name of ["accessToken", "refreshToken"]) {
        const value = parsed[name];
        if (value) {
          cookies.push({
            name,
            value,
            maxAge: Number(parsed["Max-Age"]) || 60 * 60 * 24,
          });
        }
      }
    }

    return cookies.length ? cookies : "unavailable";
  } catch (error) {
    console.error("[proxy] refresh error", error);
    return "unavailable";
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  let accessToken = request.cookies.get("accessToken")?.value;
  const refreshToken = request.cookies.get("refreshToken")?.value;
  let userRole = getRole(accessToken);
  let newCookies: NewCookie[] = [];
  let clearCookies = false;

  // 1. Refresh a missing or expired access token
  if (!userRole && refreshToken) {
    const result = await refreshTokens(request, refreshToken);

    if (result === "rejected") {
      clearCookies = true;
    } else if (result !== "unavailable") {
      newCookies = result;
      // so this same page render sees the new token
      newCookies.forEach((c) => request.cookies.set(c.name, c.value));
      accessToken = request.cookies.get("accessToken")?.value;
      userRole = getRole(accessToken);
    }
  } else if (!userRole && accessToken) {
    clearCookies = true;
  }

  // Apply cookie changes to whichever response we return
  const finish = (response: NextResponse) => {
    newCookies.forEach((c) =>
      response.cookies.set(c.name, c.value, {
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        path: "/",
        maxAge: c.maxAge,
      })
    );
    if (clearCookies) {
      response.cookies.delete("accessToken");
      response.cookies.delete("refreshToken");
    }
    return response;
  };

  const next = () =>
    finish(NextResponse.next({ request: { headers: request.headers } }));
  const redirectTo = (path: string) =>
    finish(NextResponse.redirect(new URL(path, request.url)));

  const routeOwner = getRouteOwner(pathname);
  const isAuth = isAuthRoute(pathname);

  // 2. Not logged in: only auth pages are reachable
  if (!userRole) {
    if (isAuth) return next();

    const loginUrl = new URL("/login", request.url);
    if (pathname !== "/") loginUrl.searchParams.set("redirect", pathname);
    return finish(NextResponse.redirect(loginUrl));
  }

  // 3. Logged in: skip auth pages and "/"
  if (isAuth || pathname === "/") {
    return redirectTo(getDefaultDashboardRoute(userRole));
  }

  // 4. Public and common routes
  if (routeOwner === null || routeOwner === "COMMON") return next();

  // 5. /dashboard → role dashboard
  if (pathname === "/dashboard" || pathname === "/dashboard/") {
    return redirectTo(getUserDashboardRoute(userRole));
  }

  // 6. Role-based protection
  if (userRole === "ADMIN") return next();
  if (routeOwner === "MODERATOR" && userRole === "MODERATOR") return next();
  if (routeOwner === "ADMIN" || routeOwner === "MODERATOR") {
    return redirectTo(getDefaultDashboardRoute(userRole));
  }

  return next();
}

export const config = {
  matcher: [
    // Skips API, Next internals, and any file with an extension
    "/((?!api|_next/static|_next/image|asset|favicon.ico|sitemap.xml|robots.txt|.well-known|.*\\..*).*)",
  ],
};