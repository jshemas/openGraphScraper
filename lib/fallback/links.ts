import type { CheerioAPI } from 'cheerio';

/**
 * Resolves and validates a page URL.
 *
 * @param value - Absolute or relative URL.
 * @param pageUrl - Optional URL of the page containing the value.
 * @returns An absolute HTTP(S) URL, or undefined when it cannot be used safely.
 */
export const normalizePageUrl = (value: string | undefined, pageUrl: string | undefined): string | undefined => {
  if (!value) return undefined;
  if (!pageUrl) {
    try {
      const resolved = new URL(value).toString();
      return /^https?:\/\//i.test(resolved) ? resolved : undefined;
    } catch {
      return /^[a-z][a-z\d+.-]*:/i.test(value.trim()) ? undefined : value;
    }
  }
  try {
    const resolved = new URL(value, pageUrl).toString();
    return /^https?:\/\//i.test(resolved) ? resolved : undefined;
  } catch {
    return undefined;
  }
};

/**
 * Finds a link element by rel token and optional hreflang.
 *
 * @param $ - Loaded Cheerio document.
 * @param rel - Required rel token.
 * @param hreflang - Optional hreflang value.
 * @returns The link href, when present.
 */
export const getLinkHref = ($: CheerioAPI, rel: string, hreflang?: string): string | undefined => {
  let result: string | undefined;
  $('link[rel]').each((index, link) => {
    if (result) return;
    const relValues = ($(link).attr('rel') ?? '').toLowerCase().split(/\s+/);
    if (!relValues.includes(rel.toLowerCase())) return;
    if (hreflang) {
      if (($(link).attr('hreflang') ?? '').toLowerCase() !== hreflang.toLowerCase()) return;
    }
    result = $(link).attr('href')?.trim();
  });
  return result;
};

/**
 * Finds the preferred RSS, JSON Feed, or Atom discovery link.
 *
 * @param $ - Loaded Cheerio document.
 * @param pageUrl - Optional URL of the page containing the feed link.
 * @returns An absolute HTTP(S) feed URL, or undefined when none is valid.
 */
export const getFeedUrl = ($: CheerioAPI, pageUrl: string | undefined): string | undefined => {
  let baseUrl = pageUrl;
  const baseHref = $('base[href]').first().attr('href')?.trim();
  if (baseHref) {
    try {
      baseUrl = new URL(baseHref, pageUrl).toString();
    } catch {
      baseUrl = pageUrl;
    }
  }

  const feedTypes = ['application/rss+xml', 'application/feed+json', 'application/atom+xml'];
  for (const feedType of feedTypes) {
    let fallbackHref: string | undefined;
    for (const link of $('link[href][type]').toArray()) {
      const type = ($(link).attr('type') ?? '').split(';')[0].trim().toLowerCase();
      if (type !== feedType) continue;
      const href = $(link).attr('href')?.trim();
      if (!href) continue;
      const normalized = normalizePageUrl(href, baseUrl);
      if (!normalized || !/^https?:\/\//i.test(normalized)) continue;
      const relValues = ($(link).attr('rel') ?? '').toLowerCase().split(/\s+/);
      if (relValues.includes('alternate')) {
        return normalized;
      }
      fallbackHref ??= normalized;
    }
    if (fallbackHref) {
      return fallbackHref;
    }
  }
  return undefined;
};

/**
 * Determines whether an iframe URL is likely a known media player.
 *
 * @param value - Iframe source URL.
 * @returns True for known player hosts or embed/player paths.
 */
export const isPlayerIframe = (value: string): boolean => {
  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase().replace(/^www\./, '');
    const embedHosts = new Set([
      'player.twitch.tv',
      'player.vimeo.com',
      'youtube.com',
      'youtube-nocookie.com',
      'dailymotion.com',
      'geo.dailymotion.com',
    ]);
    return embedHosts.has(hostname)
      || /(?:^|\/)(?:embed|e|player)(?:\/|$)/i.test(url.pathname);
  } catch {
    return false;
  }
};
