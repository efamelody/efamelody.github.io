import type { BloggerPost } from "./blogger";

export interface PostSummary {
  id: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  dateLabel: string;
  readingMinutes: number;
  labels: string[];
  imageUrl: string | null;
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
};

export function decodeHtmlEntities(text: string): string {
  return text.replace(
    /&(#[xX][0-9a-fA-F]+|#\d+|[a-zA-Z][a-zA-Z0-9]+);/g,
    (match, entity: string) => {
      if (entity.startsWith("#")) {
        const isHex = entity[1] === "x" || entity[1] === "X";
        const code = Number.parseInt(entity.slice(isHex ? 2 : 1), isHex ? 16 : 10);
        return Number.isFinite(code) && code > 0 && code <= 0x10ffff
          ? String.fromCodePoint(code)
          : match;
      }
      return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
    },
  );
}

export function toPlainText(html: string): string {
  const stripped = html
    .replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(
      /<\/?(?:p|div|section|article|header|footer|h[1-6]|li|ul|ol|blockquote|figure|figcaption|table|thead|tbody|tr|td|th|pre)\b[^>]*>/gi,
      " ",
    )
    .replace(/<[^>]*>/g, "");

  return decodeHtmlEntities(stripped).replace(/\s+/g, " ").trim();
}

export function truncateText(text: string, maxLength: number): string {
  const characters = Array.from(text);
  if (characters.length <= maxLength) return text;

  const slice = characters.slice(0, maxLength).join("");
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > maxLength * 0.6 ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[\s,;:.!?-]+$/, "")}…`;
}

export function getExcerpt(html: string, maxLength = 185): string {
  return truncateText(toPlainText(html ?? ""), maxLength);
}

export function getReadingMinutes(html: string): number {
  const words = toPlainText(html ?? "").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function formatPostDate(date: string): string {
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? "" : dateFormatter.format(parsed);
}

export function extractFirstImageSrc(html: string): string | null {
  const match = html.match(
    /<img\b[^>]*\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i,
  );
  return match?.[1] ?? match?.[2] ?? match?.[3] ?? null;
}

export function upgradeImageUrl(url: string): string {
  return url
    .replace(/\/s(\d{2,4})(?:-c)?\//, (match, size: string) =>
      Number(size) < 1200 ? "/w1200/" : match,
    )
    .replace(/=s(\d{2,4})(?:-c)?(?=$|[&#])/, (match, size: string) =>
      Number(size) < 1200 ? "=w1200" : match,
    );
}

export function normalizeImageUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;

  const absolute = trimmed.startsWith("//")
    ? `https:${trimmed}`
    : trimmed.replace(/^http:\/\//i, "https://");

  return /^https:\/\//i.test(absolute) ? absolute : null;
}

export function getPostImageUrl(
  post: Pick<BloggerPost, "images" | "content">,
): string | null {
  const candidate =
    post.images?.[0]?.url || extractFirstImageSrc(post.content ?? "");
  const normalized = candidate ? normalizeImageUrl(candidate) : null;

  return normalized ? upgradeImageUrl(normalized) : null;
}

export function toPostSummary(post: BloggerPost): PostSummary {
  const content = post.content ?? "";
  const title = decodeHtmlEntities((post.title ?? "").trim()) || "Untitled";

  return {
    id: post.id,
    title,
    excerpt: getExcerpt(content),
    publishedAt: post.published,
    dateLabel: formatPostDate(post.published),
    readingMinutes: getReadingMinutes(content),
    labels: (post.labels ?? []).slice(0, 4),
    imageUrl: getPostImageUrl(post),
  };
}
