/**
 * Where to go after signing in, taken from the address the user came with.
 * Only pages of this app: anything else would let a link to the sign-in page
 * lead to a foreign site.
 */
export function safeRedirect(
  wanted: string | null,
  origin: string,
  fallback: string,
): URL {
  const home = new URL(fallback, origin);
  if (!wanted) return home;
  try {
    const url = new URL(wanted, origin);
    return url.origin === new URL(origin).origin ? url : home;
  } catch {
    return home;
  }
}

/**
 * The path to open after signing in, from the address of the sign-in page:
 * the page the visitor was sent here from (`from` is set by src/proxy.ts,
 * `callbackUrl` by Auth.js), else `fallback`.
 */
export function pathAfterSignIn(address: string, fallback: string): string {
  const { searchParams, origin } = new URL(address);
  const { pathname, search, hash } = safeRedirect(
    searchParams.get("from") ?? searchParams.get("callbackUrl"),
    origin,
    fallback,
  );
  // on its own, a path that starts with "//" names another site
  return pathname.startsWith("//") ? fallback : pathname + search + hash;
}
