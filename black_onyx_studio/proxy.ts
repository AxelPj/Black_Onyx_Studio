import { NextResponse, type NextRequest } from "next/server";

// /en/… = anglais ; tout le reste = français, sans préfixe et sans cookie.
// Les adresses françaises sont réécrites en interne vers /fr/… (l'adresse affichée ne change pas),
// et /fr/… redirige vers l'adresse sans préfixe pour qu'une page n'ait qu'une seule adresse.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (/^\/en(\/|$)/.test(pathname)) return;
  const url = request.nextUrl.clone();
  if (/^\/fr(\/|$)/.test(pathname)) {
    url.pathname = pathname.replace(/^\/fr/, "") || "/";
    return NextResponse.redirect(url, 308);
  }
  url.pathname = `/fr${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // pas les fichiers internes de Next, ni les fichiers de public (avec une extension), ni /.well-known
  matcher: ["/((?!_next|\\.well-known|.*\\.[\\w]+$).*)"],
};
