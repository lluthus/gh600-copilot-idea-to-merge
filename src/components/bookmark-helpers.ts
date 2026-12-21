export type Bookmark = {
  url: string;
  slug: string;
};

export const BOOKMARK_SEPARATOR = ' :: ';

export function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) throw new Error('Enter a URL.');

  const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(trimmed);
  const hasPort = /^[^/?#]+:\d+(?:[/?#]|$)/.test(trimmed);
  const candidate = hasScheme && !hasPort ? trimmed : `https://${trimmed}`;
  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    throw new Error('Enter a valid HTTP or HTTPS URL.');
  }
  if ((url.protocol !== 'http:' && url.protocol !== 'https:') || !url.hostname) {
    throw new Error('Enter a valid HTTP or HTTPS URL.');
  }
  return url.pathname === '/' && !url.search && !url.hash
    ? url.href.slice(0, -1)
    : url.href;
}

export function parseBookmarks(raw: string | null): Bookmark[] {
  if (!raw) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];

  const bookmarks: Bookmark[] = [];
  for (const entry of data) {
    if (typeof entry !== 'object' || entry === null) continue;
    const { url, slug } = entry as Record<string, unknown>;
    if (typeof url !== 'string' || typeof slug !== 'string' || !/^mona-[a-z\d]+$/i.test(slug)) continue;
    try {
      if (!/^https?:\/\//i.test(url)) continue;
      bookmarks.push({ url: normalizeUrl(url), slug });
    } catch {
      continue;
    }
  }
  return bookmarks;
}

export function generateSlug(bookmarks: Bookmark[]): string {
  const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const used = new Set(bookmarks.map((bookmark) => bookmark.slug));
  let counter = 0;
  let slug: string;
  do {
    let value = ++counter;
    let encoded = '';
    do {
      encoded = alphabet[value % 62] + encoded;
      value = Math.floor(value / 62);
    } while (value > 0);
    slug = `mona-${encoded}`;
  } while (used.has(slug));
  return slug;
}

export function formatBookmark(bookmark: Bookmark): string {
  return `${bookmark.url}${BOOKMARK_SEPARATOR}${bookmark.slug}`;
}
