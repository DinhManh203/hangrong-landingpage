const ALLOWED_EXTERNAL_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);
const SAFE_CLASS_TOKEN_RE = /^[a-zA-Z0-9\-_:/.]+$/;
const SAFE_ID_RE = /^[a-zA-Z][a-zA-Z0-9\-_]{0,63}$/;
const SAFE_SLUG_RE = /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*)?$/;

export type RichTextToken =
  | { kind: "text"; value: string }
  | { kind: "bold"; value: string }
  | { kind: "italic"; value: string }
  | { kind: "link"; label: string; href: string }
  | { kind: "br" };

export function sanitizeUrl(raw: string | undefined | null, fallback = "#"): string {
  if (typeof raw !== "string") return fallback;
  // Remove ASCII control characters and surrounding spaces to prevent scheme smuggling
  const cleaned = raw.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  if (!cleaned) return "";

  if (cleaned.startsWith("/") && !cleaned.startsWith("//")) {
    return cleaned;
  }
  if (cleaned.startsWith("#")) {
    return cleaned;
  }

  try {
    const parsed = new URL(cleaned);
    if (ALLOWED_EXTERNAL_PROTOCOLS.has(parsed.protocol.toLowerCase())) {
      return cleaned;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function sanitizePageSlug(raw: string | undefined | null): string {
  if (typeof raw !== "string") return "/trang-moi";
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\/-]+/g, "-")
    .replace(/\/+/g, "/")
    .replace(/^-+|-+$/g, "");
  const withSlash = cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
  const trimmedTrailing = withSlash.length > 1 ? withSlash.replace(/\/+$/, "") : withSlash;
  return SAFE_SLUG_RE.test(trimmedTrailing) ? trimmedTrailing : "/trang-moi";
}

export function sanitizeClassName(raw: string | undefined | null): string {
  if (typeof raw !== "string") return "";
  return raw
    .slice(0, 320)
    .split(/\s+/)
    .filter((token) => SAFE_CLASS_TOKEN_RE.test(token))
    .join(" ");
}

export function sanitizeElementId(raw: string | undefined | null): string {
  if (typeof raw !== "string") return "";
  const cleaned = raw.trim();
  return SAFE_ID_RE.test(cleaned) ? cleaned : "";
}

export function sanitizePlainText(raw: string | undefined | null, maxLength = 4000): string {
  if (typeof raw !== "string") return "";
  return raw.replace(/[<>]/g, "").slice(0, maxLength);
}

/**
 * Parses safe inline formatting (`**bold**`, `*italic*`, `[label](url)`, newlines) into AST tokens.
 * Raw HTML is stripped so arbitrary script or tag injection is structurally impossible.
 */
export function tokenizeSafeRichText(raw: string | undefined | null): RichTextToken[] {
  if (typeof raw !== "string" || !raw) return [];
  const clean = raw.replace(/[<>]/g, "");
  const lines = clean.split(/\r?\n/);
  const tokens: RichTextToken[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;

  lines.forEach((line, lineIdx) => {
    let lastIndex = 0;
    for (const match of line.matchAll(pattern)) {
      const idx = match.index ?? 0;
      if (idx > lastIndex) {
        tokens.push({ kind: "text", value: line.slice(lastIndex, idx) });
      }
      const part = match[0];
      if (part.startsWith("**") && part.endsWith("**")) {
        tokens.push({ kind: "bold", value: part.slice(2, -2) });
      } else if (part.startsWith("*") && part.endsWith("*")) {
        tokens.push({ kind: "italic", value: part.slice(1, -1) });
      } else if (part.startsWith("[")) {
        const sep = part.indexOf("](");
        const label = part.slice(1, sep);
        const rawHref = part.slice(sep + 2, -1);
        tokens.push({ kind: "link", label, href: sanitizeUrl(rawHref, "#") });
      }
      lastIndex = idx + part.length;
    }

    if (lastIndex < line.length) {
      tokens.push({ kind: "text", value: line.slice(lastIndex) });
    }
    if (lineIdx < lines.length - 1) {
      tokens.push({ kind: "br" });
    }
  });

  return tokens;
}
