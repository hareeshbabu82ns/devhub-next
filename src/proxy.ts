import NextAuth from "next-auth";
import { safeRedirect } from "@/lib/auth/redirect";
import { authOptionsPartial } from "@/lib/auth/utils";
import {
  apiRoutePrefix,
  DEFAULT_LOGIN_REDIRECT,
  // privateRoutes,
  publicRoutes,
} from "./config/routes";

const { auth } = NextAuth(authOptionsPartial);

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const queryParams = nextUrl.searchParams;

  const isApiAuthRoute = nextUrl.pathname.startsWith(apiRoutePrefix);
  const isPublicRoute = publicRoutes.includes(nextUrl.pathname);

  if (isApiAuthRoute) {
    return;
  }

  if (
    isLoggedIn &&
    (nextUrl.pathname === "/sign-in" || nextUrl.pathname === "/sign-up")
  ) {
    return Response.redirect(
      safeRedirect(
        queryParams.get("from") ?? queryParams.get("callbackUrl"),
        nextUrl.origin,
        DEFAULT_LOGIN_REDIRECT,
      ),
    );
  }

  if (!isLoggedIn && !isPublicRoute) {
    // code asking for data needs an answer it can read, not a sign-in page
    if (nextUrl.pathname.startsWith("/api/")) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    let from = nextUrl.pathname;
    if (nextUrl.search) {
      from += nextUrl.search;
    }
    return Response.redirect(
      new URL(`/sign-in?from=${encodeURIComponent(from)}`, nextUrl),
    );
  }

  if (isLoggedIn && nextUrl.pathname === "/") {
    return Response.redirect(new URL("/dashboard", nextUrl));
  }

  return;
});

export const config = {
  // Upload routes are left out on purpose: the proxy buffers request bodies
  // and caps them at 10 MB, which would truncate large uploads. Those routes
  // (/api/upload, /api/dictionary/upload, /api/dictionary/restore,
  // /api/visvarupa/files) check the session themselves.
  matcher: [
    "/((?!api/upload$|api/dictionary/upload$|api/dictionary/restore$|api/visvarupa/files$|.*\\..*|_next).*)",
    "/",
    "/api/((?!upload$|dictionary/upload$|dictionary/restore$|visvarupa/files$).*)",
    "/trpc(.*)",
  ],
};
