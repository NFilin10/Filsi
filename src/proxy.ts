import createMiddleware from "next-intl/middleware";
import type {NextRequest} from "next/server";
import {routing} from "./i18n/routing";

const localize = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  // Brackets are reserved for route templates, not public slugs.
  if (/(?:\[|%5b)/i.test(request.nextUrl.pathname)) {
    return new Response("Not Found", {status: 404});
  }

  return localize(request);
}

export const config = {
  matcher: "/((?!api|studio|_next|_vercel|media|.*\\..*).*)",
};
