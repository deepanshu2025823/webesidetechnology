/**
 * Fills in the `alt` and `title` attributes that rich-text content written in
 * the admin editor tends to leave out, so every image and link on a public page
 * carries them (SEO checkers flag any that don't).
 *
 * Runs on the server before the HTML is rendered; attributes already present
 * and non-empty are left exactly as written.
 */

const ATTR_ESCAPE: Record<string, string> = { "&": "&amp;", '"': "&quot;", "<": "&lt;", ">": "&gt;" };

/** Plain text of an HTML fragment, whitespace collapsed. Entities are kept as written. */
function textOf(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

/** Escapes a value for a double-quoted attribute, leaving existing entities alone. */
function attr(value: string) {
  return value.replace(/&(?![a-z]+;|#\d+;|#x[\da-f]+;)|["<>]/gi, (c) => ATTR_ESCAPE[c] ?? c);
}

function getAttr(tag: string, name: string): string | null {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return m ? (m[1] ?? m[2] ?? m[3] ?? "") : null;
}

/** Sets (or replaces an empty) attribute on an opening tag. */
function setAttr(tag: string, name: string, value: string) {
  const re = new RegExp(`\\s${name}\\s*=\\s*(?:"[^"]*"|'[^']*'|[^\\s>]+)`, "i");
  const pair = ` ${name}="${attr(value)}"`;
  if (re.test(tag)) return tag.replace(re, pair);
  return tag.replace(/\s*(\/?)>$/, (_, slash: string) => `${pair}${slash ? " /" : ""}>`);
}

/** A readable name from an image file name: "/uploads/our-team_2024.jpg" → "our team 2024". */
function nameFromSrc(src: string | null) {
  if (!src || src.startsWith("data:")) return "";
  const file = decodeURIComponent(src.split(/[?#]/)[0].split("/").pop() ?? "").replace(/\.[a-z0-9]+$/i, "");
  const words = file.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  // Hashes and timestamps from the uploader say nothing about the picture.
  return /[a-z]{3,}/i.test(words) && !/^[a-f0-9 ]{16,}$/i.test(words) ? words : "";
}

/**
 * @param html     Rich text from the database.
 * @param fallback What the content is about (the post, page or service title),
 *                 used when an image or link gives nothing better to go on.
 */
export function withSeoAttributes(html: string | null | undefined, fallback: string): string {
  if (!html) return "";

  let imageCount = 0;
  const withImages = html.replace(/<img\b[^>]*>/gi, (tag) => {
    imageCount += 1;
    let out = tag;
    let alt = (getAttr(out, "alt") ?? "").trim();
    if (!alt) {
      alt = (getAttr(out, "title") ?? "").trim() || nameFromSrc(getAttr(out, "src")) || `${fallback} – image ${imageCount}`;
      out = setAttr(out, "alt", alt);
    }
    if (!(getAttr(out, "title") ?? "").trim()) out = setAttr(out, "title", alt);
    return out;
  });

  return withImages.replace(/(<a\b[^>]*>)([\s\S]*?)<\/a>/gi, (whole, open: string, inner: string) => {
    if ((getAttr(open, "title") ?? "").trim()) return whole;
    const href = getAttr(open, "href") ?? "";
    const label =
      textOf(inner) ||
      (getAttr(open, "aria-label") ?? "").trim() ||
      (inner.match(/<img\b[^>]*>/i) ? (getAttr(inner.match(/<img\b[^>]*>/i)![0], "alt") ?? "").trim() : "") ||
      (href.startsWith("mailto:") ? `Email ${href.slice(7)}` : href.startsWith("tel:") ? `Call ${href.slice(4)}` : "") ||
      fallback;
    return setAttr(open, "title", label) + inner + "</a>";
  });
}
