import type { CheerioAPI } from 'cheerio';

/** A normalized favicon URL with ranking data used to choose the best candidate. */
export interface FaviconCandidate {
  candidatePriority: number;
  height: number;
  priority: number;
  square: boolean;
  url: string;
  width: number;
}

/**
 * Resolves a favicon URL and rejects unsupported schemes and fragment-only values.
 *
 * @param value - Candidate URL from the document.
 * @param pageUrl - URL of the page being scraped.
 * @param baseUrl - Resolved document base URL, when available.
 * @returns An acceptable favicon URL, or undefined.
 */
export const normalizeFaviconUrl = (
  value: string | undefined,
  pageUrl: string | undefined,
  baseUrl: string | undefined,
): string | undefined => {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith('#')) return undefined;

  try {
    const resolved = new URL(trimmed, baseUrl ?? pageUrl).toString();
    return /^https?:\/\//i.test(resolved) ? resolved : undefined;
  } catch {
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (!pageUrl && !baseUrl && !/^[a-z][a-z\d+.-]*:/i.test(trimmed)) return trimmed;
    return undefined;
  }
};

/**
 * Reads the largest declared favicon dimensions.
 *
 * @param sizes - HTML sizes attribute value.
 * @returns The width and height of the largest size, or zeroes when absent.
 */
export const getFaviconSize = (sizes: string | undefined): { height: number; width: number } => {
  let height = 0;
  let width = 0;
  if (!sizes) return { height, width };

  for (const match of sizes.matchAll(/(?<![^\s,])(\d+)\s*[x×]\s*(\d+)(?![^\s,])/gi)) {
    const candidateWidth = Number(match[1]);
    const candidateHeight = Number(match[2]);
    if (candidateWidth > width) {
      width = candidateWidth;
      height = candidateHeight;
    }
  }
  return { height, width };
};

/**
 * Calculates the icon-format score, weighted by its declared width.
 *
 * @param url - Normalized favicon URL.
 * @param width - Declared icon width.
 * @returns A score used to rank favicon candidates.
 */
export const getFaviconPriority = (url: string, width: number): number => {
  const lowerUrl = url.toLowerCase();
  const size = width > 0 ? width : 1;
  if (lowerUrl.includes('apple')) return 5 * size;
  if (lowerUrl.includes('android')) return 5 * size;
  if (/\.png(?:$|[?/#])/i.test(lowerUrl)) return 5 * size;
  if (/\.jpe?g(?:$|[?/#])/i.test(lowerUrl)) return 4 * size;
  if (/\.svg(?:$|[?/#])/i.test(lowerUrl)) return 3 * size;
  if (/\.ico(?:$|[?/#])/i.test(lowerUrl)) return 2 * size;
  return size;
};

/**
 * Collects and ranks favicon links and metadata from a document.
 *
 * @param $ - Loaded Cheerio document.
 * @param pageUrl - URL of the page being scraped.
 * @returns Favicon candidates ordered by preference.
 */
export const getFaviconCandidates = (
  $: CheerioAPI,
  pageUrl: string | undefined,
): FaviconCandidate[] => {
  let baseUrl = pageUrl;
  const baseHref = $('base[href]').first().attr('href')?.trim();
  if (baseHref) {
    try {
      baseUrl = new URL(baseHref, pageUrl).toString();
    } catch {
      baseUrl = pageUrl;
    }
  }

  const candidates = new Map<string, FaviconCandidate>();
  let usedConventionalFallback = false;
  /** Adds a normalized candidate unless it has already been collected. */
  const addCandidate = (
    value: string | undefined,
    sizes?: string,
    candidatePriority = 500,
  ) => {
    const url = normalizeFaviconUrl(value, pageUrl, baseUrl);
    if (!url || candidates.has(url)) return;
    const { height, width } = getFaviconSize(sizes);
    candidates.set(url, {
      candidatePriority,
      height,
      priority: getFaviconPriority(url, width),
      square: width > 0 && width === height,
      url,
      width,
    });
  };

  $('link[rel]').each((index, link) => {
    const relValues = ($(link).attr('rel') ?? '')
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    if (!relValues.some((rel) => rel.includes('icon'))) return;
    let candidatePriority = 600;
    if (relValues.includes('shortcut')) candidatePriority = 1000;
    else if (relValues.includes('icon')) candidatePriority = 900;
    else if (relValues.includes('mask-icon')) candidatePriority = 800;
    else if (relValues.some((rel) => rel.startsWith('apple-touch-icon'))) candidatePriority = 700;
    addCandidate($(link).attr('href'), $(link).attr('sizes'), candidatePriority);
  });

  $('link[type]').each((index, link) => {
    const type = ($(link).attr('type') ?? '').toLowerCase().split(';')[0].trim();
    if (!['image/png', 'image/ico', 'image/x-icon'].includes(type)) return;
    addCandidate($(link).attr('href'), $(link).attr('sizes'), 500);
  });

  $('meta[name], meta[property]').each((index, meta) => {
    const name = (
      $(meta).attr('name')
      ?? $(meta).attr('property')
      ?? ''
    ).toLowerCase();
    const content = $(meta).attr('content')?.trim();
    if (!content) return;
    if ((name.startsWith('msapplication-') && name.includes('tileimage'))
      || (name.startsWith('msapplication-') && name.includes('logo'))
      || name.includes('appicon')) {
      addCandidate(content, undefined, 400);
    }
  });

  if (pageUrl && candidates.size === 0) {
    usedConventionalFallback = true;
    try {
      addCandidate(new URL('/favicon.ico', baseUrl ?? pageUrl).toString());
      addCandidate(new URL('/favicon.png', baseUrl ?? pageUrl).toString());
    } catch {
      // The page URL is already validated by the caller.
    }
  }

  if (usedConventionalFallback) return [...candidates.values()];

  return [...candidates.values()].sort((a, b) => (
    b.candidatePriority - a.candidatePriority
    || Number(b.square) - Number(a.square)
    || b.priority - a.priority
    || b.width - a.width
  ));
};
