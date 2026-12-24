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
