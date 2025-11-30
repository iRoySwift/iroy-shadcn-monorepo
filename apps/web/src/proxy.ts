import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { withAuth } from "next-auth/middleware";
import { NextRequest } from "next/server";

const publicPages = ["/signin", "/signup"];

const intlMiddleware = createMiddleware(routing);

const authMiddleware = withAuth(req => intlMiddleware(req), {
  callbacks: {
    authorized: ({ token }) => Boolean((token as { user?: unknown })?.user),
  },
  pages: {
    signIn: "/signin",
  },
});

export default function middleware(req: NextRequest) {
  const publicPathnameRegex = RegExp(
    `^(/(${routing.locales.join("|")}))?(${publicPages
      .flatMap(p => (p === "/" ? ["", "/"] : p))
      .join("|")})/?$`,
    "i"
  );
  const isPublicPage = publicPathnameRegex.test(req.nextUrl.pathname);

  if (isPublicPage) {
    return intlMiddleware(req);
  } else {
    // @ts-expect-error - Doesn't accept correct type
    return authMiddleware(req);
  }
}

export const config = {
  // Match all pathnames except for
  // - … if they start with `/api`, `/trpc`, `/_next` or `/_vercel`
  // - … the ones containing a dot (e.g. `favicon.ico`)
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
