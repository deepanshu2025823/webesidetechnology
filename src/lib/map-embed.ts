import "server-only";

/**
 * Turns whatever an editor pasted into Settings → Map into something Google
 * will actually show inside a page.
 *
 * Google only allows its /maps/embed pages in an iframe; a normal Maps link,
 * a "share.google" link or a maps.app.goo.gl short link is refused with
 * "www.google.com refused to connect". Those are followed to the place or
 * search they point at, and shown through the keyless `?q=…&output=embed`
 * map embed page instead. Results are kept for a day.
 */
const cache = new Map<string, { at: number; src: string | null }>();
const DAY = 24 * 60 * 60 * 1000;

// The keyless "?q=…&output=embed" form answers with a redirect to this page,
// and the redirect itself carries X-Frame-Options; going straight to the
// embed page skips it.
const embedFor = (query: string) =>
  `https://www.google.com/maps/embed?origin=mfe&pb=!1m2!2m1!1s${encodeURIComponent(query).replace(/%20/g, "+")}`;

function queryFrom(url: URL): string | null {
  const q = url.searchParams.get("q") ?? url.searchParams.get("query");
  if (q) return q;
  // /maps/place/<name>/@lat,lng… or /maps/@lat,lng,zoom
  const place = url.pathname.match(/\/maps\/place\/([^/]+)/);
  if (place) return decodeURIComponent(place[1].replace(/\+/g, " "));
  const at = url.pathname.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (at) return `${at[1]},${at[2]}`;
  return null;
}

async function follow(link: string): Promise<URL | null> {
  let current = link;
  for (let hop = 0; hop < 6; hop++) {
    const res = await fetch(current, { redirect: "manual", signal: AbortSignal.timeout(6000) }).catch(() => null);
    const next = res?.headers.get("location");
    if (!res || !next || res.status < 300 || res.status >= 400) return new URL(current);
    current = new URL(next, current).toString();
  }
  return new URL(current);
}

export async function mapEmbedSrc(raw: string, fallbackQuery = ""): Promise<string | null> {
  const value = raw?.trim() ?? "";
  // A whole <iframe …> pasted in: take its src.
  const fromIframe = value.match(/src=["']([^"']+)["']/i)?.[1];
  const input = fromIframe ?? value;
  // Nothing set means no map, as before; the address is only a fallback for a
  // link that cannot be turned into one.
  if (!input) return null;
  const fallback = fallbackQuery.trim() ? embedFor(fallbackQuery.trim()) : null;

  const hit = cache.get(input);
  if (hit && Date.now() - hit.at < DAY) return hit.src ?? fallback;

  let src: string | null = null;
  try {
    const url = new URL(input);
    if (/google\./.test(url.hostname) && url.pathname.startsWith("/maps/embed")) {
      src = url.toString();
    } else if (/google\./.test(url.hostname) && url.pathname.startsWith("/maps")) {
      const q = queryFrom(url);
      src = q ? embedFor(q) : null;
    } else {
      // Short and share links: see where they really go.
      const landed = await follow(input);
      const q = landed ? queryFrom(landed) : null;
      src = q ? embedFor(q) : null;
    }
  } catch {
    // Not a URL at all - treat the text itself as an address to look up.
    src = embedFor(input);
  }

  cache.set(input, { at: Date.now(), src });
  return src ?? fallback;
}
