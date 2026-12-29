import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

export function proxy(request: import("next/server").NextRequest) {
  return intlMiddleware(request);
}

export const config = {
  // Every page path, with or without a locale. next-intl advertises the
  // locale-less form as `x-default`, so it has to redirect rather than 404.
  // The API, Next's own files and anything with an extension are left alone.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
