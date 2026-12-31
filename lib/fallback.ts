import chardet from 'chardet';
import type { CheerioAPI } from 'cheerio';
import type { Element } from 'domhandler';

import {
  defaultUrlValidatorSettings,
  findImageTypeFromUrl,
  isImageTypeValid,
  isUrlValid,
} from './utils';
import type {
  AudioObject,
  OpenGraphScraperOptions,
  ImageObject,
  OgObjectInternal,
  OnlyGetOpenGraphInfoItem,
  VideoObject,
} from './types';

interface ArticleFallback {
  author?: string;
  description?: string;
  lang?: string;
  publisher?: string;
  title?: string;
}

const normalizeLocale = (value: string | undefined): string | undefined => {
  if (!value) return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
};

const getArticleFallback = ($: CheerioAPI): ArticleFallback => {
  const candidates = ['article', '[role="main"]', 'main', '.post-content', '.article-content', '.entry-content'];
  const articleSelector = candidates.find((selector) => {
    const text = $(selector).text().replace(/\s+/g, ' ').trim();
    return text.length >= 100;
  });
  if (!articleSelector) return {};

  const description = $(articleSelector).find('p')
    .toArray()
    .map((element) => $(element).text().replace(/\s+/g, ' ').trim())
    .find((text) => text.length >= 40);

  const author = [
    $(articleSelector).find('.author, .byline, [rel="author"], [itemprop="author"] [itemprop="name"]').first().text(),
    $('meta[name="author"]').attr('content'),
    $('[itemprop="author"] [itemprop="name"]').attr('content'),
  ]
    .map((value) => value?.replace(/\s+/g, ' ').trim())
    .find((value) => value);

  const title = $(articleSelector).find('h1').first().text().replace(/\s+/g, ' ').trim();
  const publisher = [
    ...$('meta').toArray()
      .filter((meta) => {
        const key = meta.attribs.property || meta.attribs.name;
        return typeof key === 'string' && key.toLowerCase() === 'og:site_name';
      })
      .map((meta) => meta.attribs.content.replace(/\s+/g, ' ').trim())
      .filter((value): value is string => Boolean(value)),
    ...$('meta').toArray()
      .filter((meta) => {
        const key = meta.attribs.property || meta.attribs.name;
        return typeof key === 'string' && key.toLowerCase() === 'og:article:publisher';
      })
      .map((meta) => meta.attribs.content.replace(/\s+/g, ' ').trim())
      .filter((value): value is string => Boolean(value)),
  ][0];
  const inLanguage = normalizeLocale($('meta[itemprop="inLanguage"]').attr('content'));
  const htmlLang = normalizeLocale($('html').attr('lang'));
  const lang = inLanguage ?? htmlLang;

  return {
    author,
    description,
    lang,
    publisher,
    title: title ? title : undefined,
  };
};

/**
 * Checks whether an element has a non-empty attribute value.
 *
 * @param selector - Cheerio selector for the element.
 * @param attribute - Attribute name to inspect.
 * @param $ - Loaded Cheerio document.
 * @returns True when the attribute exists and contains characters.
 */
const doesElementExist = (selector:string, attribute:string, $: CheerioAPI) => (
  $(selector).attr(attribute) && ($(selector).attr(attribute)?.length ?? 0) > 0
);

interface FaviconCandidate {
  candidatePriority: number;
  height: number;
  priority: number;
  square: boolean;
  url: string;
  width: number;
}

const normalizeFaviconUrl = (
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

const getFaviconSize = (sizes: string | undefined): { height: number; width: number } => {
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

const getFaviconPriority = (url: string, width: number): number => {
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

const getFaviconCandidates = (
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

const X_DOMAINS = new Set(['twitter.com', 'x.com']);
const USERNAME_REGEX = /^[A-Za-z0-9_]{1,15}$/;
const SPOTIFY_DOMAINS = new Set(['spotify.com', 'spotify.link']);
const SOUNDCLOUD_DOMAINS = new Set(['soundcloud.com']);
const REDDIT_DOMAINS = new Set(['reddit.com', 'redd.it']);
const INSTAGRAM_DOMAINS = new Set(['instagram.com']);
const INSTAGRAM_POST_PATH = /\/(?:p|reels?|tv|stories)\//i;
const AMZN_DOMAINS = new Set(['a.co', 'amzn.asia', 'amzn.com', 'amzn.eu', 'amzn.in', 'amzn.to']);
const AMAZON_SUFFIXES = [
  'ae', 'ca', 'cn', 'co.jp', 'co.uk', 'co.za', 'com', 'com.au', 'com.be', 'com.br',
  'com.mx', 'com.tr', 'de', 'eg', 'es', 'fr', 'ie', 'in', 'it', 'nl', 'pl', 'sa', 'se', 'sg',
];
const AMAZON_DOMAINS = new Set([
  ...AMZN_DOMAINS,
  ...AMAZON_SUFFIXES.map((suffix) => `amazon.${suffix}`),
]);
const AMAZON_SUFFIX_LANGUAGES: Record<string, string> = {
  ca: 'en',
  cn: 'zh',
  'co.jp': 'ja',
  'co.uk': 'en',
  'com.mx': 'es',
  com: 'en',
  de: 'de',
  es: 'es',
  fr: 'fr',
  in: 'en',
  it: 'it',
};

/**
 * Determines whether a URL belongs to Amazon or one of its short domains.
 */
const isAmazonUrl = (url: string | undefined): boolean => {
  if (!url) return false;
  try {
    const hostname = new URL(url).hostname.toLowerCase().replace(/^www\./, '');
    return [...AMAZON_DOMAINS].some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));
  } catch {
    return false;
  }
};

/**
 * Gets the language associated with an Amazon country domain.
 */
const getAmazonLocale = (url: string | undefined): string | undefined => {
  if (!url) return undefined;
  try {
    const hostname = new URL(url).hostname.toLowerCase().replace(/^www\./, '');
    for (const suffix of AMAZON_SUFFIXES) {
      const domain = `amazon.${suffix}`;
      if (hostname === domain || hostname.endsWith(`.${domain}`)) {
        return AMAZON_SUFFIX_LANGUAGES[suffix];
      }
    }
  } catch {
    return undefined;
  }
  return undefined;
};

/**
 * Determines whether a URL belongs to Instagram.
 */
const isInstagramUrl = (url: string | undefined): boolean => {
  if (!url) return false;
  try {
    const hostname = new URL(url).hostname.toLowerCase().replace(/^www\./, '');
    return INSTAGRAM_DOMAINS.has(hostname) || hostname.endsWith('.instagram.com');
  } catch {
    return false;
  }
};

/**
 * Finds the first image candidate embedded by Instagram in a post page.
 */
const getInstagramFirstImage = (body: string, $: CheerioAPI): string | undefined => {
  const sources = [body];
  $('script').each((index, script) => {
    const text = $(script).text();
    if (text) sources.push(text);
  });

  for (const source of sources) {
    const match = /"image_versions2"\s*:\s*\{"candidates"\s*:\s*\[\s*\{[^[]*?"url"\s*:\s*"([^"]+)"/.exec(
      source,
    );
    if (!match?.[1]) continue;
    try {
      const url: unknown = JSON.parse(`"${match[1]}"`);
      if (typeof url === 'string') return url;
    } catch {
      // Continue checking script contents and fall back to Open Graph metadata.
    }
  }
  return undefined;
};

/**
 * Parses an Instagram description date into an ISO 8601 date.
 */
const getInstagramDescriptionDate = (description: string | undefined): string | undefined => {
  if (!description) return undefined;
  const match = /\bon\s+([A-Za-z]+\s+\d{1,2},\s+\d{4})/i.exec(description);
  if (!match?.[1]) return undefined;
  const date = new Date(`${match[1]} GMT`);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};

/**
 * Determines whether a URL belongs to Spotify or Spotify's short-link service.
 */
const isSpotifyUrl = (url: string | undefined): boolean => {
  if (!url) return false;
  try {
    const hostname = new URL(url).hostname.toLowerCase().replace(/^www\./, '');
    return [...SPOTIFY_DOMAINS].some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));
  } catch {
    return false;
  }
};

/**
 * Determines whether a URL belongs to SoundCloud.
 */
const isSoundCloudUrl = (url: string | undefined): boolean => {
  if (!url) return false;
  try {
    const hostname = new URL(url).hostname.toLowerCase().replace(/^www\./, '');
    return [...SOUNDCLOUD_DOMAINS].some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));
  } catch {
    return false;
  }
};

/**
 * Determines whether a URL belongs to Reddit or Reddit's short-link service.
 */
const isRedditUrl = (url: string | undefined): boolean => {
  if (!url) return false;
  try {
    const hostname = new URL(url).hostname.toLowerCase();
    return [...REDDIT_DOMAINS].some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));
  } catch {
    return false;
  }
};

/**
 * Determines whether a URL belongs to Twitter or X.
 *
 * @param url - URL to inspect.
 * @returns True when the URL hostname is twitter.com or x.com.
 */
const isXUrl = (url: string | undefined): boolean => {
  if (!url) return false;
  try {
    const hostname = new URL(url).hostname.toLowerCase().replace(/^www\./, '');
    return X_DOMAINS.has(hostname);
  } catch {
    return false;
  }
};

/**
 * Extracts a username from an X or Twitter profile URL.
 *
 * @param url - Profile URL to inspect.
 * @returns The username when present and valid.
 */
const getProfileUsername = (url: string | undefined): string | undefined => {
  if (!url) return undefined;
  const { pathname } = new URL(url);
  const [, username = ''] = pathname.split('/');
  if (!USERNAME_REGEX.test(username)) return undefined;
  return username;
};

/**
 * Extracts an author name from an X page title.
 *
 * @param title - Page title to inspect.
 * @returns The author name before the X title suffix.
 */
const getAuthorName = (title: string | undefined): string | undefined => {
  if (!title) return undefined;
  const name = title.split(' on X:')[0].split(' (@')[0].trim();
  return name ? name : undefined;
};

/**
 * Determines whether a URL belongs to TikTok.
 */
const isTikTokUrl = (url: string | undefined): boolean => {
  if (!url) return false;
  try {
    const hostname = new URL(url).hostname.toLowerCase().replace(/^www\./, '');
    return hostname === 'tiktok.com' || hostname.endsWith('.tiktok.com');
  } catch {
    return false;
  }
};

/**
 * Extracts a TikTok username from a profile or video URL.
 */
const getTikTokUsername = (url: string | undefined): string | undefined => {
  if (!url) return undefined;
  try {
    const match = /^\/@([^/]+)/.exec(new URL(url).pathname);
    return match?.[1];
  } catch {
    return undefined;
  }
};

interface TikTokUser {
  nickname?: unknown;
  uniqueId?: unknown;
  avatarLarger?: unknown;
  createTime?: unknown;
}

interface TikTokVideo {
  desc?: unknown;
  createTime?: unknown;
  author?: TikTokUser;
  video?: {
    originCover?: unknown;
    cover?: unknown;
  };
}

/**
 * Gets TikTok's universal rehydration state.
 */
const getTikTokScope = ($: CheerioAPI): Record<string, unknown> | undefined => {
  const content = $('script[id="__UNIVERSAL_DATA_FOR_REHYDRATION__"]').text();
  if (!content) return undefined;
  try {
    const parsed = JSON.parse(content) as Record<string, unknown>;
    return parsed.__DEFAULT_SCOPE__ as Record<string, unknown> | undefined;
  } catch {
    return undefined;
  }
};

const getTikTokVideo = ($: CheerioAPI): TikTokVideo | undefined => {
  const scope = getTikTokScope($);
  const videoDetail = scope?.['webapp.video-detail'] as Record<string, unknown> | undefined;
  const itemInfo = videoDetail?.itemInfo as Record<string, unknown> | undefined;
  return itemInfo?.itemStruct as TikTokVideo | undefined;
};

const getTikTokUser = ($: CheerioAPI): TikTokUser | undefined => {
  const scope = getTikTokScope($);
  const userDetail = scope?.['webapp.user-detail'] as Record<string, unknown> | undefined;
  const userInfo = userDetail?.userInfo as Record<string, unknown> | undefined;
  return userInfo?.user as TikTokUser | undefined;
};

const getTikTokAuthorDetails = (url: string | undefined, $: CheerioAPI, title: string | undefined) => {
  const video = getTikTokVideo($);
  const user = video?.author ?? getTikTokUser($);
  const authorName = typeof user?.nickname === 'string' && user.nickname.trim()
    ? user.nickname.trim()
    : getTextTitle(title)
      ?.split(' on TikTok')[0]
      ?.split(' (@')[0]
      ?.split(' | TikTok')[0]
      ?.trim();
  const username = typeof user?.uniqueId === 'string' && user.uniqueId
    ? user.uniqueId
    : getTikTokUsername(url);
  return { authorName, username };
};

const getTikTokTimestampFromId = (url: string | undefined): string | undefined => {
  if (!url) return undefined;
  try {
    const match = /\/video\/(\d+)/.exec(new URL(url).pathname);
    if (!match) return undefined;
    const timestamp = Number(BigInt(match[1]) >> 32n);
    if (!Number.isSafeInteger(timestamp) || timestamp < 0) return undefined;
    const milliseconds = timestamp * 1000;
    const date = new Date(milliseconds);
    return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
  } catch {
    return undefined;
  }
};

const getTikTokCreateTime = ($: CheerioAPI): string | undefined => {
  const video = getTikTokVideo($);
  const user = getTikTokUser($);
  const createTime = video?.createTime ?? user?.createTime;
  if (typeof createTime !== 'string' && typeof createTime !== 'number') return undefined;
  const timestamp = Number(createTime);
  if (!Number.isFinite(timestamp) || timestamp < 0) return undefined;
  const date = new Date(timestamp * 1000);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};

/**
 * Parses JSON-LD script contents into an array of objects.
 *
 * @param $ - Loaded Cheerio document.
 * @returns Successfully parsed JSON-LD top-level objects.
 */
const getJsonLdObjects = ($: CheerioAPI): unknown[] => {
  const objects: unknown[] = [];
  $('script[type="application/ld+json"]').each((index, script) => {
    const text = $(script).text().trim();
    if (!text) return;
    let parsed: unknown;
    try {
      parsed = JSON.parse(text.replace(/(\r\n|\n|\r)/gm, ''));
    } catch {
      return;
    }
    if (Array.isArray(parsed)) {
      parsed.forEach((item: unknown) => objects.push(item));
    } else {
      objects.push(parsed);
    }
  });
  return objects;
};

const getJsonLdDate = (
  objects: unknown[],
  keys: readonly ('dateModified' | 'datePublished' | 'dateCreated')[],
): string | undefined => {
  for (const key of keys) {
    const visit = (value: unknown): string | undefined => {
      if (Array.isArray(value)) {
        for (const item of value) {
          const date = visit(item);
          if (date) return date;
        }
        return undefined;
      }
      if (!value || typeof value !== 'object') return undefined;

      const object = value as Record<string, unknown>;
      const date = object[key];
      if (typeof date === 'string' && date.trim()) return date.trim();

      for (const nested of Object.values(object)) {
        const found = visit(nested);
        if (found) return found;
      }
      return undefined;
    };

    for (const object of objects) {
      const date = visit(object);
      if (date) return date;
    }
  }
  return undefined;
};

/**
 * Trims title text and ignores values that contain only whitespace.
 */
const getTextTitle = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined;
  return value.trim().length > 0 ? value : undefined;
};

/**
 * Normalizes description text and ignores empty values.
 */
const getTextDescription = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const description = value.trim();
  return description.length > 0 ? description : undefined;
};

/**
 * Gets articleBody or description values from nested JSON-LD structures.
 */
const getJsonLdDescription = (
  objects: unknown[],
  key: 'articleBody' | 'description',
): string | undefined => {
  const visit = (value: unknown): string | undefined => {
    if (!value || typeof value !== 'object') return undefined;
    if (Array.isArray(value)) {
      for (const item of value) {
        const description = visit(item);
        if (description) return description;
      }
      return undefined;
    }

    const object = value as Record<string, unknown>;
    const description = getTextDescription(object[key]);
    if (description) return description;

    for (const nested of Object.values(object)) {
      const nestedDescription = visit(nested);
      if (nestedDescription) return nestedDescription;
    }
    return undefined;
  };

  for (const object of objects) {
    const description = visit(object);
    if (description) return description;
  }
  return undefined;
};

const normalizePublisher = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const normalized = value.replace(/\s+/g, ' ').trim();
  return normalized.length > 0 && normalized.length <= 150 ? normalized : undefined;
};

const getJsonLdPublisher = (objects: unknown[]): string | undefined => {
  const visit = (value: unknown): string | undefined => {
    if (Array.isArray(value)) {
      for (const item of value) {
        const publisher = visit(item);
        if (publisher) return publisher;
      }
      return undefined;
    }
    if (!value || typeof value !== 'object') return undefined;

    const object = value as Record<string, unknown>;
    const publisher = object.publisher;
    if (typeof publisher === 'string') {
      const normalized = normalizePublisher(publisher);
      if (normalized) return normalized;
    } else if (publisher && typeof publisher === 'object') {
      const publisherObject = publisher as Record<string, unknown>;
      const publisherName = normalizePublisher(publisherObject.name)
        ?? normalizePublisher(publisherObject.alternateName)
        ?? normalizePublisher(publisherObject.legalName);
      if (publisherName) return publisherName;
    }

    for (const nested of Object.values(object)) {
      const found = visit(nested);
      if (found) return found;
    }
    return undefined;
  };

  for (const object of objects) {
    const publisher = visit(object);
    if (publisher) return publisher;
  }
  return undefined;
};

const getMetaContent = ($: CheerioAPI, properties: string[]): string | undefined => {
  const wanted = new Set(properties.map((property) => property.toLowerCase()));
  for (const meta of $('meta').toArray()) {
    const key = meta.attribs.property || meta.attribs.name;
    if (!key || !wanted.has(key.toLowerCase())) continue;
    const content = normalizePublisher(meta.attribs.content);
    if (content) return content;
  }
  return undefined;
};

const getTitlePublisher = (title: string | undefined): string | undefined => {
  if (!title) return undefined;
  let suffix = /^.*?[-|]\s+(.*)$/.exec(title)?.[1]?.trim();
  while (suffix) {
    const nested = /^.*?[-|]\s+(.*)$/.exec(suffix)?.[1]?.trim();
    if (!nested) break;
    suffix = nested;
  }
  return normalizePublisher(suffix);
};

const getPublisherFallback = (
  ogObject: OgObjectInternal,
  jsonLdObjects: unknown[],
  $: CheerioAPI,
): string | undefined => {
  const jsonLdPublisher = getJsonLdPublisher(jsonLdObjects);
  if (jsonLdPublisher) return jsonLdPublisher;

  const metaPublisher = normalizePublisher(ogObject.ogSiteName)
    ?? getMetaContent($, ['citation_publisher', 'citation_journal_title', 'dcterms.publisher', 'dc.publisher'])
    ?? normalizePublisher(ogObject.citationPublisher)
    ?? normalizePublisher(ogObject.citationJournalTitle)
    ?? normalizePublisher(ogObject.dctermsPublisher)
    ?? normalizePublisher(ogObject.dcPublisher)
    ?? getMetaContent($, ['og:site_name']);
  if (metaPublisher) return metaPublisher;

  const applicationName = $('meta[name*="application-name" i]').attr('content');
  if (normalizePublisher(applicationName)) return normalizePublisher(applicationName);

  const appTitle = $('meta[name*="app-title" i]').attr('content');
  if (normalizePublisher(appTitle)) return normalizePublisher(appTitle);

  const appName = $('meta[property*="app_name" i], meta[name*="app_name" i]').attr('content');
  if (normalizePublisher(appName)) return normalizePublisher(appName);

  const publisherMeta = getMetaContent($, ['publisher']);
  if (publisherMeta) return publisherMeta;

  const twitterAppName = normalizePublisher(ogObject.twitterAppNameiPhone)
    ?? normalizePublisher(ogObject.twitterAppNameiPad)
    ?? normalizePublisher(ogObject.twitterAppNameGooglePlay);
  if (twitterAppName) return twitterAppName;

  // inline SVG logos can embed CSS and scripts, which are not part of the name
  const getVisibleText = (selector: string) => $(selector).first().clone()
    .find('style, script')
    .remove()
    .end()
    .text();
  const logo = normalizePublisher(getVisibleText('#logo'))
    ?? normalizePublisher(getVisibleText('.logo'))
    ?? normalizePublisher(getVisibleText('a[class*="brand" i]'))
    ?? normalizePublisher($('[class*="logo" i] a img[alt]').first().attr('alt'))
    ?? normalizePublisher($('[class*="logo" i] img[alt]').first().attr('alt'));
  if (logo) return logo;

  const articlePublisher = normalizePublisher(ogObject.articlePublisher)
    ?? normalizePublisher(ogObject.ogArticlePublisher)
    ?? normalizePublisher(ogObject.dcPublisher);
  if (articlePublisher) return articlePublisher;

  return getTitlePublisher(getTextTitle($('title').first().text()));
};

/**
 * Gets an author name from JSON-LD author or brand objects.
 */
const getJsonLdAuthor = (objects: unknown[]): string | undefined => {
  const normalizeAuthor = (value: unknown): string | undefined => {
    if (typeof value === 'string') {
      const author = value.replace(/\s+/g, ' ').trim();
      return author || undefined;
    }
    if (!value || typeof value !== 'object') return undefined;
    const authorObject = value as Record<string, unknown>;
    return normalizeAuthor(authorObject.name);
  };

  const visitDirectStrings = (value: unknown, key: 'author' | 'brand'): string | undefined => {
    if (Array.isArray(value)) {
      for (const item of value) {
        const author = visitDirectStrings(item, key);
        if (author) return author;
      }
      return undefined;
    }
    if (!value || typeof value !== 'object') return undefined;

    const object = value as Record<string, unknown>;
    if (typeof object[key] === 'string') return normalizeAuthor(object[key]);
    return undefined;
  };

  const visitAuthorObjects = (value: unknown, key: 'author' | 'brand'): string | undefined => {
    if (Array.isArray(value)) {
      for (const item of value) {
        const author = visitAuthorObjects(item, key);
        if (author) return author;
      }
      return undefined;
    }
    if (!value || typeof value !== 'object') return undefined;

    const object = value as Record<string, unknown>;
    if (typeof object[key] === 'object' && !Array.isArray(object[key])) {
      const author = normalizeAuthor(object[key]);
      if (author) return author;
    }
    for (const nested of Object.values(object)) {
      if (nested === object[key]) continue;
      const author = visitAuthorObjects(nested, key);
      if (author) return author;
    }
    return undefined;
  };

  for (const key of ['author', 'brand'] as const) {
    for (const object of objects) {
      if (!object || typeof object !== 'object') continue;
      const root = object as Record<string, unknown>;
      if (typeof root[key] === 'string') {
        const author = normalizeAuthor(root[key]);
        if (author) return author;
      }
    }
    for (const object of objects) {
      const author = visitDirectStrings(object, key);
      if (author) return author;
    }
    for (const object of objects) {
      const author = visitAuthorObjects(object, key);
      if (author) return author;
    }
  }
  return undefined;
};

/**
 * Gets the first non-empty headline from JSON-LD objects.
 */
const getJsonLdHeadline = (objects: unknown[]): string | undefined => {
  const visit = (value: unknown): string | undefined => {
    if (!value || typeof value !== 'object') return undefined;
    if (Array.isArray(value)) {
      for (const item of value) {
        const headline = visit(item);
        if (headline) return headline;
      }
      return undefined;
    }

    const object = value as Record<string, unknown>;
    const headline = getTextTitle(object.headline);
    if (headline) return headline;

    for (const [key, nested] of Object.entries(object)) {
      if (key === 'headline') continue;
      const nestedHeadline = visit(nested);
      if (nestedHeadline) return nestedHeadline;
    }
    return undefined;
  };

  for (const object of objects) {
    const headline = visit(object);
    if (headline) return headline;
  }
  return undefined;
};

/**
 * Gets a description or image value from supported X JSON-LD structures.
 *
 * @param objects - Parsed JSON-LD objects.
 * @param key - JSON-LD value to retrieve.
 * @returns The matching JSON-LD string value.
 */
const getJsonLdValue = (objects: unknown[], key: 'description' | 'contentUrl'): string | undefined => {
  for (const object of objects) {
    if (!object || typeof object !== 'object') continue;
    const root = object as Record<string, unknown>;
    const entities = Array.isArray(root.mainEntity) ? root.mainEntity : [root.mainEntity];
    for (const entity of entities) {
      if (!entity || typeof entity !== 'object') continue;
      const mainEntity = entity as Record<string, unknown>;
      if (key === 'description' && typeof mainEntity.description === 'string') {
        return mainEntity.description;
      }
      if (key === 'contentUrl') {
        if (typeof mainEntity.image === 'string') return mainEntity.image;
        if (mainEntity.image && typeof mainEntity.image === 'object') {
          const image = mainEntity.image as Record<string, unknown>;
          if (typeof image.contentUrl === 'string') return image.contentUrl;
        }
      }
    }
  }
  return undefined;
};

/**
 * Gets Spotify metadata from JSON-LD MusicRecording and CreativeWork objects.
 */
const getSpotifyJsonLdValue = (
  objects: unknown[],
  key: 'author' | 'date' | 'description',
): string | undefined => {
  const visit = (value: unknown): string | undefined => {
    if (!value || typeof value !== 'object') return undefined;
    if (Array.isArray(value)) {
      for (const item of value) {
        const result = visit(item);
        if (result) return result;
      }
      return undefined;
    }

    const object = value as Record<string, unknown>;
    if (key === 'date' && typeof object.datePublished === 'string') {
      return object.datePublished;
    }
    if (key === 'description' && typeof object.description === 'string') {
      const description = object.description;
      const separator = 'on Spotify. ';
      if (description.includes(separator)) return description.split(separator)[1]?.trim();
      if (/^Listen on Spotify:\s*/i.test(description)) {
        return description.replace(/^Listen on Spotify:\s*/i, '').trim();
      }
      return description.trim();
    }
    if (key === 'author') {
      const types = Array.isArray(object['@type']) ? object['@type'] : [object['@type']];
      if (types.includes('MusicGroup') && typeof object.name === 'string' && object.name.trim()) {
        return object.name.trim();
      }
      for (const artistKey of ['byArtist', 'artist', 'creator']) {
        const artist = object[artistKey];
        const artists = Array.isArray(artist) ? artist : [artist];
        for (const item of artists) {
          if (typeof item === 'string' && item.trim()) return item.trim();
          if (item && typeof item === 'object') {
            const name = (item as Record<string, unknown>).name;
            if (typeof name === 'string' && name.trim()) return name.trim();
          }
        }
      }
    }

    for (const nested of Object.values(object)) {
      const result = visit(nested);
      if (result) return result;
    }
    return undefined;
  };

  for (const object of objects) {
    const result = visit(object);
    if (result) return result;
  }
  return undefined;
};

/**
 * Finds video content URLs and embed URLs in nested JSON-LD data.
 *
 * @param objects - Parsed JSON-LD objects.
 * @returns A deduplicated list of video URLs.
 */
const getJsonLdVideoUrls = (objects: unknown[]): string[] => {
  const urls = new Set<string>();

  /**
   * Recursively visits nested JSON-LD values.
   *
   * @param value - Current JSON-LD array or object.
   * @returns Nothing.
   */
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (!value || typeof value !== 'object') return;
    const object = value as Record<string, unknown>;
    const type = object['@type'];
    const types = Array.isArray(type) ? type : [type];
    const isVideo = types.some((item) => typeof item === 'string'
      && /(?:^|\/)VideoObject$/i.test(item));
    for (const key of ['contentUrl', 'embedUrl']) {
      const candidate = object[key];
      const candidates = Array.isArray(candidate) ? candidate : [candidate];
      candidates.forEach((item) => {
        let url: string | undefined;
        if (typeof item === 'string') url = item;
        else if (item && typeof item === 'object') {
          const nestedUrl = (item as Record<string, unknown>).url;
          if (typeof nestedUrl === 'string') url = nestedUrl;
        }
        if (url && (isVideo || /\.(?:mp4|m4v|mov|webm|ogv|m3u8|mpd|f4m)(?:$|[?#])/i.test(url))) {
          urls.add(url);
        }
      });
    }
    Object.values(object).forEach(visit);
  };
  objects.forEach(visit);
  return [...urls];
};

/**
 * Finds audio content URLs in nested JSON-LD data.
 *
 * @param objects - Parsed JSON-LD objects.
 * @returns A deduplicated list of audio URLs.
 */
const getJsonLdAudioUrls = (objects: unknown[]): string[] => {
  const urls = new Set<string>();
  const audioExtension = /\.(?:aac|aiff|alac|flac|m4a|mp3|mpga|oga|ogg|opus|wav|weba|wma)(?:$|[?#])/i;

  const visit = (value: unknown): void => {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (!value || typeof value !== 'object') return;

    const object = value as Record<string, unknown>;
    const type = object['@type'];
    const types = Array.isArray(type) ? type : [type];
    const isAudio = types.some((item) => typeof item === 'string'
      && /(?:^|\/)(?:AudioObject|MusicRecording|PodcastEpisode)$/i.test(item));
    const candidate = object.contentUrl;
    const candidates = Array.isArray(candidate) ? candidate : [candidate];
    candidates.forEach((item) => {
      let url: string | undefined;
      if (typeof item === 'string') url = item;
      else if (item && typeof item === 'object') {
        const nestedUrl = (item as Record<string, unknown>).url;
        if (typeof nestedUrl === 'string') url = nestedUrl;
      }
      if (url && (isAudio || audioExtension.test(url))) urls.add(url);
    });

    Object.values(object).forEach(visit);
  };
  objects.forEach(visit);
  return [...urls];
};

/**
 * Resolves a media URL against the page URL.
 *
 * @param value - Relative or absolute media URL.
 * @param pageUrl - Optional URL of the page containing the media.
 * @returns An absolute URL when resolution succeeds.
 */
const normalizeMediaUrl = (value: string | undefined, pageUrl: string | undefined): string | undefined => {
  if (!value) return undefined;
  if (!pageUrl) return value;
  try {
    return new URL(value, pageUrl).toString();
  } catch {
    return value;
  }
};

/**
 * Extracts image URLs from common JSON-LD image shapes.
 */
const getJsonLdImageUrls = (objects: unknown[], pageUrl: string | undefined): string[] => {
  const urls = new Set<string>();

  const addUrl = (value: unknown): void => {
    if (typeof value !== 'string') return;
    const normalized = normalizeMediaUrl(value.trim(), pageUrl);
    if (normalized && /^https?:\/\//i.test(normalized)) urls.add(normalized);
  };

  const visit = (value: unknown): void => {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (!value || typeof value !== 'object') return;

    const object = value as Record<string, unknown>;
    for (const key of ['image', 'thumbnailUrl', 'contentUrl']) {
      const candidate = object[key];
      if (Array.isArray(candidate)) {
        candidate.forEach((item) => {
          if (typeof item === 'string') addUrl(item);
          else if (item && typeof item === 'object') {
            const image = item as Record<string, unknown>;
            addUrl(image.url);
            addUrl(image.contentUrl);
          }
        });
      } else if (typeof candidate === 'string') {
        addUrl(candidate);
      } else if (candidate && typeof candidate === 'object') {
        const image = candidate as Record<string, unknown>;
        addUrl(image.url);
        addUrl(image.contentUrl);
      }
    }

    Object.values(object).forEach(visit);
  };

  objects.forEach(visit);
  return [...urls].slice(0, 10);
};

const getSrcsetCandidate = (value: string | undefined): string | undefined => {
  if (!value) return undefined;
  let selectedUrl: string | undefined;
  let selectedSize = -1;

  value.split(',').forEach((candidate) => {
    const parts = candidate.trim().split(/\s+/);
    const url = parts[0];
    const descriptor = parts[1] ?? '';
    if (!url) return;
    let size = 1;
    if (/^\d+(?:\.\d+)?w$/i.test(descriptor)) {
      size = Number.parseFloat(descriptor);
    } else if (/^\d+(?:\.\d+)?x$/i.test(descriptor)) {
      size = Number.parseFloat(descriptor) * 1000;
    }
    if (size > selectedSize) {
      selectedSize = size;
      selectedUrl = url;
    }
  });
  return selectedUrl;
};

const getImageElementSource = ($: CheerioAPI, element: Element): string | undefined => {
  const $element = $(element);
  const srcset = getSrcsetCandidate(
    $element.attr('srcset')?.trim() ?? $element.attr('data-srcset')?.trim(),
  );
  if (srcset) return srcset;

  const attributes = ['data-src', 'data-original', 'data-lazy-src', 'src'];
  for (const attribute of attributes) {
    const value = $element.attr(attribute)?.trim();
    if (value) return value;
  }
  return undefined;
};

const isInvisibleImage = ($: CheerioAPI, element: Element): boolean => {
  const $element = $(element);
  if (($element.attr('aria-hidden') ?? '').toLowerCase() === 'true') return true;
  const style = ($element.attr('style') ?? '').replace(/\s+/g, '').toLowerCase();
  return style.includes('display:none') || style.includes('visibility:hidden');
};

/**
 * Extracts square-logo URLs from JSON-LD objects.
 *
 * JSON-LD logo values must describe a square image with both dimensions.
 */
const getJsonLdLogoUrl = (objects: unknown[], pageUrl: string | undefined): string | undefined => {
  const normalizedDimension = (value: unknown): number | undefined => {
    if (typeof value !== 'number' && typeof value !== 'string') return undefined;
    const dimension = Number(value);
    return Number.isInteger(dimension) && dimension > 0 ? dimension : undefined;
  };

  const getLogoUrl = (value: unknown): string | undefined => {
    if (!value || typeof value !== 'object') return undefined;
    const logo = value as Record<string, unknown>;
    const width = normalizedDimension(logo.width);
    const height = normalizedDimension(logo.height);
    if (!width || !height || width !== height) return undefined;
    if (typeof logo.url !== 'string') return undefined;

    const normalized = normalizeMediaUrl(logo.url.trim(), pageUrl);
    return normalized && /^https?:\/\//i.test(normalized) ? normalized : undefined;
  };

  const visit = (value: unknown): string | undefined => {
    if (Array.isArray(value)) {
      for (const item of value) {
        const found = visit(item);
        if (found) return found;
      }
      return undefined;
    }
    if (!value || typeof value !== 'object') return undefined;

    const object = value as Record<string, unknown>;
    for (const parentName of ['brand', 'organization', 'place', 'product', 'service', 'publisher']) {
      const parent = object[parentName];
      if (parent && typeof parent === 'object') {
        const logo = (parent as Record<string, unknown>).logo;
        const found = getLogoUrl(logo);
        if (found) return found;
      }
    }

    const logo = getLogoUrl(object.logo);
    if (logo) return logo;
    if (object.logo && typeof object.logo === 'object') {
      const nestedLogoUrl = (object.logo as Record<string, unknown>).url;
      if (typeof nestedLogoUrl === 'string') {
        const normalized = normalizeMediaUrl(nestedLogoUrl.trim(), pageUrl);
        if (normalized && /^https?:\/\//i.test(normalized)) {
          const logoObject = object.logo as Record<string, unknown>;
          if (normalizedDimension(logoObject.width) === normalizedDimension(logoObject.height)
            && normalizedDimension(logoObject.width)) {
            return normalized;
          }
        }
      }
    }

    for (const nested of Object.values(object)) {
      const found = visit(nested);
      if (found) return found;
    }
    return undefined;
  };

  for (const object of objects) {
    const found = visit(object);
    if (found) return found;
  }
  return undefined;
};

/**
 * Resolves and validates a page URL.
 *
 * @param value - Absolute or relative URL.
 * @param pageUrl - Optional URL of the page containing the value.
 * @returns An absolute HTTP(S) URL, or undefined when it cannot be used safely.
 */
const normalizePageUrl = (value: string | undefined, pageUrl: string | undefined): string | undefined => {
  if (!value) return undefined;
  if (!pageUrl) return /^https?:\/\//i.test(value) ? value : value;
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
const getLinkHref = ($: CheerioAPI, rel: string, hreflang?: string): string | undefined => {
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
const getFeedUrl = ($: CheerioAPI, pageUrl: string | undefined): string | undefined => {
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
 * Converts a valid positive HTML dimension to a number.
 *
 * @param value - Dimension attribute value.
 * @returns A positive integer dimension, or undefined.
 */
const positiveDimension = (value: string | undefined): number | undefined => {
  if (!value) return undefined;
  const dimension = Number(value);
  return Number.isInteger(dimension) && dimension > 0 ? dimension : undefined;
};

/**
 * Determines whether an iframe URL is likely a known media player.
 *
 * @param value - Iframe source URL.
 * @returns True for known player hosts or embed/player paths.
 */
const isPlayerIframe = (value: string): boolean => {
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

/**
 * Applies Open Graph, HTML, X, and JSON-LD fallback values to an extracted object.
 *
 * @param ogObject - Current extracted Open Graph object.
 * @param options - Open Graph scraper options.
 * @param $ - Loaded Cheerio document.
 * @param body - Original HTML body text.
 * @returns The object with fallback values applied.
 */
export function fallback(ogObject: OgObjectInternal, options: OpenGraphScraperOptions, $: CheerioAPI, body: string) {
  /**
   * Determines whether a fallback field should run.
   *
   * @param key - Fallback field to evaluate.
   * @returns True when the fallback is enabled for the field.
   */
  const shouldFallback = (key: OnlyGetOpenGraphInfoItem): boolean => {
    if (!options.onlyGetOpenGraphInfo) {
      return true;
    }
    if (options.onlyGetOpenGraphInfo === true) {
      return false;
    }
    return !options.onlyGetOpenGraphInfo.includes(key);
  };
  const isX = isXUrl(options.url);
  const isTikTok = isTikTokUrl(options.url);
  const isSpotify = isSpotifyUrl(options.url);
  const isSoundCloud = isSoundCloudUrl(options.url);
  const isReddit = isRedditUrl(options.url);
  const isInstagram = isInstagramUrl(options.url);
  const isAmazon = isAmazonUrl(options.url);
  const jsonLdObjects = getJsonLdObjects($);

  const ogTitle = getTextTitle(ogObject.ogTitle);
  const twitterTitle = getTextTitle(ogObject.twitterTitle);
  if (ogTitle) ogObject.ogTitle = ogTitle;
  else Reflect.deleteProperty(ogObject, 'ogTitle');
  if (twitterTitle) ogObject.twitterTitle = twitterTitle;
  else Reflect.deleteProperty(ogObject, 'twitterTitle');
  if (!ogObject.ogTitle && twitterTitle) ogObject.ogTitle = twitterTitle;

  // Instagram-specific title and author fallbacks
  if (isInstagram) {
    if (twitterTitle && shouldFallback('title')) {
      ogObject.ogTitle = twitterTitle;
    }
    if (!ogObject.author && shouldFallback('author') && ogObject.ogTitle) {
      const author = ogObject.ogTitle.split(' on Instagram')[0].trim();
      if (author) ogObject.author = author;
    }
  }

  if (ogObject.ogType === undefined && options.onlyGetOpenGraphInfo !== true
    && !$('meta').toArray().some((meta) => (meta.attribs.property || meta.attribs.name || '').toLowerCase() === 'og:type')) {
    ogObject.ogType = 'website';
  }
  if (isTikTok && !ogObject.ogSiteName) {
    ogObject.ogSiteName = 'TikTok';
  }
  if (isSpotify && !ogObject.ogSiteName) {
    ogObject.ogSiteName = 'Spotify';
  }
  if (isSoundCloud && !ogObject.ogSiteName) {
    ogObject.ogSiteName = 'SoundCloud';
  }
  if (isReddit && !ogObject.ogSiteName && options.onlyGetOpenGraphInfo !== true) {
    ogObject.ogSiteName = 'Reddit';
  }

  if (!ogObject.publisher && shouldFallback('publisher')) {
    const publisher = isAmazon ? 'Amazon' : getPublisherFallback(ogObject, jsonLdObjects, $);
    if (publisher) ogObject.publisher = publisher;
  }

  // title fallback
  if (!ogObject.ogTitle && shouldFallback('title')) {
    const amazonTitle = isAmazon
      ? getTextTitle(
        $('#productTitle').first().text()
        || $('#btAsinTitle').first().text()
        || $('h1.a-size-large').first().text()
        || $('#item_name').first().text(),
      )
      : undefined;
    const documentTitle = getTextTitle($('title').first().text());
    const headline = getJsonLdHeadline(jsonLdObjects);
    const metaTitle = getTextTitle($('head > meta[name="title"]').attr('content'));
    const citationTitle = getTextTitle(
      ogObject.citationTitle
      ?? ogObject.dctermsTitle
      ?? ogObject.dcTitle
      ?? getMetaContent($, ['citation_title', 'dcterms.title', 'dc.title']),
    );
    const postTitle = getTextTitle($('.post-title').first().text());
    const entryTitle = getTextTitle($('.entry-title').first().text());
    const h1LinkTitle = getTextTitle($('h1[class*="title" i] a').first().text());
    const h1Title = getTextTitle($('h1[class*="title" i]').first().text());

    const resolvedTitle = amazonTitle
      ?? citationTitle
      ?? documentTitle
      ?? headline
      ?? metaTitle
      ?? postTitle
      ?? entryTitle
      ?? h1LinkTitle
      ?? h1Title;
    if (resolvedTitle) ogObject.ogTitle = resolvedTitle;
  }

  // X-specific fallback for author and title
  if (isX) {
    const username = getProfileUsername(options.url);
    if (username) {
      const authorName = getAuthorName(ogObject.ogTitle);
      if (!ogObject.author && shouldFallback('author') && authorName) {
        ogObject.author = authorName;
      }
      if (!ogObject.ogTitle && shouldFallback('title')) {
        ogObject.ogTitle = authorName
          ? `${authorName} (@${username}) on X`
          : `@${username} on X`;
      }
    }
  }

  // TikTok-specific fallback for author and title
  if (isTikTok) {
    const { authorName, username } = getTikTokAuthorDetails(options.url, $, ogObject.ogTitle);
    if (!ogObject.author && shouldFallback('author') && authorName) {
      ogObject.author = authorName;
    }
    if (shouldFallback('title')) {
      if (authorName && username) {
        ogObject.ogTitle = `${authorName} (@${username}) on TikTok`;
      } else if (!ogObject.ogTitle && authorName) {
        ogObject.ogTitle = authorName;
      }
    }
  }

  // Spotify-specific author fallback
  if (isSpotify && !ogObject.author && shouldFallback('author')) {
    const author = ogObject.musicMusicianDescription
      ?? getSpotifyJsonLdValue(jsonLdObjects, 'author');
    if (author) ogObject.author = author;
  }

  // SoundCloud-specific author fallback
  if (isSoundCloud && !ogObject.author && shouldFallback('author')) {
    const author = $('.soundTitle__username').first().text().trim();
    if (author) ogObject.author = author.replace(/\s+/g, ' ');
  }

  // Amazon-specific author/brand fallback
  if (isAmazon && !ogObject.author && shouldFallback('author')) {
    const author = [
      $('.contributorNameID').first().text(),
      $('#bylineInfo').first().text(),
      $('#brand').first().text(),
    ]
      .map((value) => value.replace(/\s+/g, ' ').trim())
      .find((value) => value);
    if (author) ogObject.author = author;
  }

  // author fallback
  if (!ogObject.author && shouldFallback('author')) {
    const jsonLdAuthor = getJsonLdAuthor(jsonLdObjects);
    if (jsonLdAuthor) ogObject.author = jsonLdAuthor;
  }

  if (!ogObject.author && shouldFallback('author')) {
    const citationAuthor = ogObject.citationAuthor?.[0]
      ?? ogObject.articleAuthor?.[0]
      ?? ogObject.dctermsCreator?.[0]
      ?? ogObject.dcCreator
      ?? ogObject.dctermsContributor?.[0]
      ?? ogObject.dcContributor
      ?? getMetaContent($, [
        'citation_author',
        'article:author',
        'dcterms.creator',
        'dc.creator',
        'dcterms.contributor',
        'dc.contributor',
      ]);
    if (citationAuthor) ogObject.author = citationAuthor.replace(/\s+/g, ' ').trim();
  }

  if (!ogObject.author && shouldFallback('author')) {
    for (const [selector, strictSelector] of [
      ['[class*="user-info" i]', false],
      ['[rel="author"]', false],
      ['[itemprop*="author" i] [itemprop="name"]', false],
      ['[itemprop*="author" i]', false],
      ['a[class*="author" i]', true],
      ['[class*="author" i] a', true],
      ['a[href*="/author/" i]', true],
      ['[class*="screenname" i]', false],
      ['[class*="author" i]', true],
      ['[class*="byline" i]', true],
    ] as const) {
      $(selector).each((index, element) => {
        const content = $(element).attr('content')?.trim();
        const text = $(element).text().trim();
        const candidate = (content && content.length > 0 ? content : text).replace(/\s+/g, ' ').trim();

        // "user-info" is often the sign in widget instead of the author
        const isAccountWidget = selector.includes('user-info') && $(element).find('a')
          .toArray()
          .some((link) => /^(?:log ?in|sign ?in|sign ?up|register|登录|注册)$/i.test($(link).text().trim()));
        if (isAccountWidget) return undefined;

        if (strictSelector
          && (!/^\S+\s+\S+/.test(candidate)
            || /^\d{1,4}(?:[-/]\d{1,2}){0,2}(?:$|\s)/.test(candidate))) {
          return undefined;
        }

        if (candidate) ogObject.author = candidate;
        if (ogObject.author) {
          ogObject.author = ogObject.author.replace(/\s+/g, ' ');
          return false;
        }
        return undefined;
      });
      if (ogObject.author) break;
    }
  }

  if (!ogObject.author && shouldFallback('author') && ogObject.twitterCreator) {
    const twitterCreator = ogObject.twitterCreator.replace(/\s+/g, ' ').trim();
    if (twitterCreator) ogObject.author = twitterCreator;
  }

  if (shouldFallback('description')) {
    const description = typeof ogObject.ogDescription === 'string' && ogObject.ogDescription.trim().length > 0
      ? ogObject.ogDescription
      : getTextDescription(ogObject.twitterDescription)
      ?? getTextDescription($('head > meta[name="description"]').first().attr('content'))
      ?? getTextDescription($('head > meta[itemprop="description"]').first().attr('content'))
      ?? getJsonLdDescription(jsonLdObjects, 'articleBody')
      ?? getJsonLdDescription(jsonLdObjects, 'description');
    if (description) ogObject.ogDescription = description;
    else delete ogObject.ogDescription;

    // Description fallbacks for supported platforms
    if (!ogObject.ogDescription && isTikTok) {
      const video = getTikTokVideo($);
      const description = getTextDescription(video?.desc);
      if (description) ogObject.ogDescription = description;
    }

    if (!ogObject.ogDescription && isX) {
      const ogTitle = ogObject.ogTitle;
      if (ogTitle?.includes(' on X: "')) {
        let description = ogTitle.split(' on X: "')[1].split('" / X')[0];
        const trailingUrl = /https?:\/\/[^\s]+$/.exec(description)?.[0];
        if (trailingUrl && description.endsWith(trailingUrl)) {
          description = description.replace(trailingUrl, '').trim();
        }
        const normalizedDescription = getTextDescription(description);
        if (normalizedDescription) ogObject.ogDescription = normalizedDescription;
      }
    }

    if (!ogObject.ogDescription && isSpotify) {
      const description = getTextDescription(
        getSpotifyJsonLdValue(jsonLdObjects, 'description'),
      );
      if (description) ogObject.ogDescription = description;
    }
    if (isSpotify && ogObject.ogDescription) {
      const prefix = 'on Spotify. ';
      if (ogObject.ogDescription.includes(prefix)) {
        const description = getTextDescription(ogObject.ogDescription.split(prefix)[1]);
        if (description) ogObject.ogDescription = description;
        else delete ogObject.ogDescription;
      } else if (/^Listen on Spotify:\s*/i.test(ogObject.ogDescription)) {
        const description = getTextDescription(
          ogObject.ogDescription.replace(/^Listen on Spotify:\s*/i, ''),
        );
        if (description) ogObject.ogDescription = description;
        else delete ogObject.ogDescription;
      }
    }

    if (!ogObject.ogDescription && isSoundCloud) {
      const description = getTextDescription(
        $('.soundTitle__description').first().text(),
      );
      if (description) ogObject.ogDescription = description;
    }

    if (!ogObject.ogDescription) {
      const description = getTextDescription($('#description').first().text());
      if (description) ogObject.ogDescription = description;
    }
  }

  // Get all of images if there is no og:image info
  if (isInstagram && shouldFallback('image') && options.url) {
    if (INSTAGRAM_POST_PATH.test(new URL(options.url).pathname)) {
      const imageUrl = normalizeMediaUrl(getInstagramFirstImage(body, $), options.url);
      if (imageUrl) {
        const type = findImageTypeFromUrl(imageUrl);
        ogObject.ogImage = [{
          url: imageUrl,
          ...(isImageTypeValid(type) ? { type } : {}),
        }];
      }
    }
  } else if (isTikTok && shouldFallback('image')) {
    const video = getTikTokVideo($);
    const user = getTikTokUser($);
    const candidates = [
      typeof video?.video?.originCover === 'string' ? video.video.originCover : undefined,
      typeof video?.video?.cover === 'string' ? video.video.cover : undefined,
      typeof user?.avatarLarger === 'string' ? user.avatarLarger : undefined,
    ];
    const imageUrl = candidates
      .map((candidate) => normalizeMediaUrl(candidate, options.url))
      .find((candidate) => candidate && /^https?:\/\//i.test(candidate));
    if (!ogObject.ogImage && imageUrl) {
      const type = findImageTypeFromUrl(imageUrl);
      ogObject.ogImage = [{ url: imageUrl, ...(isImageTypeValid(type) ? { type } : {}) }];
    } else if (!ogObject.ogImage) {
      ogObject.ogImage = [];
      $('video[poster]').each((index, videoElement) => {
        const poster = normalizeMediaUrl($(videoElement).attr('poster'), options.url);
        if (!poster) return;
        const type = findImageTypeFromUrl(poster);
        ogObject.ogImage?.push({
          url: poster,
          ...(isImageTypeValid(type) ? { type } : {}),
        });
      });
      if (ogObject.ogImage.length === 0) delete ogObject.ogImage;
    }
  } else if (isAmazon && !ogObject.ogImage && shouldFallback('image')) {
    const amazonImageSelectors = [
      '#landingImage',
      '#imgBlkFront',
      '#imgTagWrapperId img',
      '.a-dynamic-image',
    ];
    let amazonImageUrl: string | undefined;
    for (const selector of amazonImageSelectors) {
      const imageElement = $(selector).first();
      if (!imageElement.length) continue;
      amazonImageUrl = normalizeMediaUrl(
        imageElement.attr('data-old-hires')?.trim()
          ?? imageElement.attr('src')?.trim(),
        options.url,
      );
      if (amazonImageUrl) break;
    }
    if (amazonImageUrl
      && isUrlValid(amazonImageUrl, options.urlValidatorSettings ?? defaultUrlValidatorSettings)) {
      const type = findImageTypeFromUrl(amazonImageUrl);
      ogObject.ogImage = [{
        url: amazonImageUrl,
        ...(isImageTypeValid(type) ? { type } : {}),
      }];
    }
  } else if (isX && shouldFallback('image')) {
    const jsonLdImage = getJsonLdValue(jsonLdObjects, 'contentUrl');
    const imageUrl = jsonLdImage
      ?? $('video').attr('poster')
      ?? $('[data-testid="tweetPhoto"] img').attr('src')
      ?? $('[data-testid="card.layoutLarge.media"] img').attr('src')
      ?? ogObject.ogImage?.at(0)?.url;
    if (imageUrl) {
      const normalizedImageUrl = imageUrl.endsWith('_200x200.jpg')
        ? imageUrl.replace('_200x200.jpg', '_400x400.jpg')
        : imageUrl;
      const type = findImageTypeFromUrl(normalizedImageUrl);
      ogObject.ogImage = [{ url: normalizedImageUrl, ...(isImageTypeValid(type) ? { type } : {}) }];
    }
  } else if (!ogObject.ogImage && shouldFallback('image')) {
    ogObject.ogImage = [];

    const itempropMetaImage = normalizeMediaUrl(
      $('meta[itemprop="image" i]').first().attr('content')?.trim(),
      options.url,
    );
    if (itempropMetaImage
      && isUrlValid(itempropMetaImage, options.urlValidatorSettings ?? defaultUrlValidatorSettings)) {
      const type = findImageTypeFromUrl(itempropMetaImage);
      ogObject.ogImage.push({
        url: itempropMetaImage,
        ...(isImageTypeValid(type) ? { type } : {}),
      });
    }
    const itempropImageElement = $('img[itemprop="image" i]').first();
    if (itempropImageElement.length) {
      const itempropElement = itempropImageElement.get(0);
      if (itempropElement) {
        const itempropImage = normalizeMediaUrl(
          getImageElementSource($, itempropElement),
          options.url,
        );
        if (itempropImage
          && isUrlValid(itempropImage, options.urlValidatorSettings ?? defaultUrlValidatorSettings)
          && !ogObject.ogImage.some((image) => image.url === itempropImage)) {
          const type = findImageTypeFromUrl(itempropImage);
          ogObject.ogImage.push({
            url: itempropImage,
            ...(isImageTypeValid(type) ? { type } : {}),
          });
        }
      }
    }

    getJsonLdImageUrls(jsonLdObjects, options.url).forEach((imageUrl) => {
      if (ogObject.ogImage?.some((image) => image.url === imageUrl)) return;
      const type = findImageTypeFromUrl(imageUrl);
      ogObject.ogImage?.push({
        url: imageUrl,
        ...(isImageTypeValid(type) ? { type } : {}),
      });
    });

    // use .each(), Cheerio's .map() is quadratic in the number of matched elements
    $('video[poster]').each((index, videoElement) => {
      const poster = normalizeMediaUrl($(videoElement).attr('poster'), options.url);
      if (!poster) return;
      const type = findImageTypeFromUrl(poster);
      ogObject.ogImage?.push({
        url: poster,
        ...(isImageTypeValid(type) ? { type } : {}),
      });
    });

    const orderedImages: Element[] = [];
    $('article img, [role="main"] img, main img, #content img').each((index, imageElement) => {
      orderedImages.push(imageElement);
    });
    const authorImage = $('img[alt*="author" i]').first();
    const authorElement = authorImage.get(0);
    if (authorElement) orderedImages.push(authorElement);
    $('img').each((index, imageElement) => {
      orderedImages.push(imageElement);
    });

    const seenImageUrls = new Set(ogObject.ogImage.map((image) => image.url));
    orderedImages.forEach((imageElement) => {
      if (ogObject.ogImage && ogObject.ogImage.length >= 10) return;
      if (isInvisibleImage($, imageElement)) return;
      const source = getImageElementSource($, imageElement)?.trim();
      if (!source) return;
      const normalizedSource = normalizeMediaUrl(source, options.url);
      if (!normalizedSource || seenImageUrls.has(normalizedSource)) return;
      if (/^data:image\/(?:gif|png|jpe?g|webp);base64,/i.test(normalizedSource)
        || /(?:^|[/_-])(?:beacon|pixel|placeholder|spacer)(?:[.?/_-]|$)/i.test(normalizedSource)) return;

      const type = findImageTypeFromUrl(source);
      if (
        !isUrlValid(normalizedSource, (options.urlValidatorSettings ?? defaultUrlValidatorSettings))
        || !isImageTypeValid(type)
      ) {
        return;
      }
      const $image = $(imageElement);
      const width = Number($image.attr('width'));
      const height = Number($image.attr('height'));
      if ((width === 1 || height === 1) && width > 0 && height > 0) return;
      const fallbackImage: ImageObject = {
        url: normalizedSource,
        type,
      };
      if (width) fallbackImage.width = width;
      if (height) fallbackImage.height = height;
      ogObject.ogImage?.push(fallbackImage);
      seenImageUrls.add(normalizedSource);
      if (ogObject.ogImage && ogObject.ogImage.length >= 10) return;
    });
    ogObject.ogImage = ogObject.ogImage
      .filter((value) => value.url !== '')
      .filter((value, index) => index < 10);
    if (ogObject.ogImage.length === 0) delete ogObject.ogImage;
  } else if (ogObject.ogImage) {
    ogObject.ogImage.map((image) => {
      if (image.url && !image.type) {
        const type = findImageTypeFromUrl(image.url);
        if (isImageTypeValid(type)) image.type = type;
      }
      return false;
    });
  }

  // audio fallback
  if (!ogObject.ogAudio && !ogObject.ogAudioURL && !ogObject.ogAudioSecureURL && shouldFallback('audioUrl')) {
    const audios: AudioObject[] = [];
    const audioExtension = /\.(?:aac|aiff|alac|flac|m4a|mp3|mpga|oga|ogg|opus|wav|weba|wma)(?:$|[?#])/i;
    const addAudio = (value: string | undefined, type?: string): void => {
      const url = normalizeMediaUrl(value?.trim(), options.url);
      if (!url || /^(?:javascript|data|ftp):/i.test(url) || audios.some((item) => item.url === url)) return;
      audios.push({
        url,
        ...(url.startsWith('https://') ? { secureUrl: url } : {}),
        ...(type ? { type } : {}),
      });
    };

    // Twitter audio cards
    ogObject.twitterPlayerStream?.forEach((source) => {
      addAudio(source, ogObject.twitterPlayerStreamContentType);
    });

    // JSON-LD AudioObject and podcast audio
    getJsonLdAudioUrls(jsonLdObjects).forEach((source) => {
      addAudio(source);
    });

    // DOM audio and source elements
    $('audio').each((index, audioElement) => {
      const elementType = $(audioElement).attr('type');
      const elementSrc = $(audioElement).attr('src');
      if (elementSrc) {
        const url = normalizeMediaUrl(elementSrc, options.url);
        if (url && (audioExtension.test(url) || /^audio\//i.test(elementType ?? ''))) {
          addAudio(url, elementType);
        }
      }
      $(audioElement).find('source').each((sourceIndex, sourceElement) => {
        const source = $(sourceElement).attr('src');
        const sourceType = $(sourceElement).attr('type');
        if (source) {
          const url = normalizeMediaUrl(source, options.url);
          if (url && (audioExtension.test(url) || /^audio\//i.test(sourceType ?? ''))) {
            addAudio(url, sourceType);
          }
        }
      });
    });

    // Standalone links to audio files
    $('a[href]').each((index, anchorElement) => {
      const href = $(anchorElement).attr('href');
      if (href && audioExtension.test(href)) addAudio(href);
    });

    if (audios.length) {
      ogObject.ogAudio = audios.slice(0, 10);
      const first = audios[0];
      if (first.url.startsWith('https://')) {
        ogObject.ogAudioSecureURL = first.secureUrl;
      } else {
        ogObject.ogAudioURL = first.url;
      }
      if (first.type) ogObject.ogAudioType = first.type;
    }
  }

  // video fallback
  if (!ogObject.ogVideo && shouldFallback('videoUrl')) {
    const videos: VideoObject[] = [];

    // JSON-LD VideoObject fallback
    getJsonLdVideoUrls(jsonLdObjects).forEach((source) => {
      const url = normalizeMediaUrl(source, options.url);
      if (!url || !/^https?:\/\//i.test(url) || videos.some((item) => item.url === url)) return;
      videos.push({
        url,
        ...(url.startsWith('https://') ? { secureUrl: url } : {}),
      });
    });

    // DOM video element fallback
    $('video').each((index, videoElement) => {
      const width = positiveDimension($(videoElement).attr('width'));
      const height = positiveDimension($(videoElement).attr('height'));
      const type = $(videoElement).attr('type');
      const videoElementValue = $(videoElement).attr('src');
      if (videoElementValue) {
        const url = normalizeMediaUrl(videoElementValue, options.url);
        if (url && /^https?:\/\//i.test(url) && !videos.some((item) => item.url === url)) {
          videos.push({
            url,
            ...(url.startsWith('https://') ? { secureUrl: url } : {}),
            ...(width ? { width } : {}),
            ...(height ? { height } : {}),
            ...(type ? { type } : {}),
          });
        }
      }
      $(videoElement).find('source').each((sourceIndex, sourceElement) => {
        const source = $(sourceElement).attr('src');
        const url = normalizeMediaUrl(source, options.url);
        if (!url || !/^https?:\/\//i.test(url) || videos.some((item) => item.url === url)) return;
        const sourceType = $(sourceElement).attr('type');
        videos.push({
          url,
          ...(url.startsWith('https://') ? { secureUrl: url } : {}),
          ...(width ? { width } : {}),
          ...(height ? { height } : {}),
          ...(sourceType ? { type: sourceType } : type ? { type } : {}),
        });
      });
    });

    // DOM iframe element fallback
    $('iframe[src]').each((index, iframeElement) => {
      const width = positiveDimension($(iframeElement).attr('width'));
      const height = positiveDimension($(iframeElement).attr('height'));
      if (width === 1 && height === 1) return;
      const url = normalizeMediaUrl($(iframeElement).attr('src'), options.url);
      if (!url || videos.some((item) => item.url === url)) return;
      if (!/^https?:\/\//i.test(url)) return;
      if (!isPlayerIframe(url)) return;
      videos.push({
        url,
        ...(url.startsWith('https://') ? { secureUrl: url } : {}),
        ...(width ? { width } : {}),
        ...(height ? { height } : {}),
        type: 'text/html',
      });
    });

    // Assign videos to ogObject if any were found
    if (videos.length) {
      ogObject.ogVideo = videos.slice(0, 10);
      if (!ogObject.twitterPlayer) {
        const players = $('iframe[src]').toArray().slice(0, 10).map((iframeElement) => {
          const url = normalizeMediaUrl($(iframeElement).attr('src'), options.url);
          const width = positiveDimension($(iframeElement).attr('width'));
          const height = positiveDimension($(iframeElement).attr('height'));
          if (!url || (width === 1 && height === 1) || !/^https?:\/\//i.test(url)) return undefined;
          if (!isPlayerIframe(url)) return undefined;
          return {
            url,
            ...(width ? { width } : {}),
            ...(height ? { height } : {}),
          };
        }).filter((player): player is { url: string; width?: number; height?: number } => Boolean(player));
        if (players.length) ogObject.twitterPlayer = players;
      }
    }
  }

  // locale fallback
  if (!ogObject.ogLocale && shouldFallback('locale')) {
    const inLanguage = normalizeLocale($('meta[itemprop="inLanguage"]').attr('content'));
    const htmlLang = normalizeLocale($('html').attr('lang'));
    const amazonLocale = isAmazon ? getAmazonLocale(options.url) : undefined;
    if (amazonLocale || inLanguage || htmlLang) {
      ogObject.ogLocale = amazonLocale ?? inLanguage ?? htmlLang;
    }
  }

  // logo normalization
  if (ogObject.ogLogo) {
    ogObject.ogLogo = normalizeMediaUrl(ogObject.ogLogo, options.url);
  }
  // logo fallback
  if (!ogObject.ogLogo && shouldFallback('logo')) {
    if (doesElementExist('meta[itemprop="logo"]', 'content', $)) {
      ogObject.ogLogo ??= normalizeMediaUrl($('meta[itemprop="logo"]').attr('content'), options.url);
    } else if (doesElementExist('img[itemprop="logo"]', 'src', $)) {
      ogObject.ogLogo ??= normalizeMediaUrl($('img[itemprop="logo"]').attr('src'), options.url);
    } else {
      const nestedLogo = $('[itemprop="logo"] img').first().attr('src');
      ogObject.ogLogo ??= normalizeMediaUrl(nestedLogo, options.url);
    }
    ogObject.ogLogo ??= getJsonLdLogoUrl(jsonLdObjects, options.url);
  }
  // delete ogLogo if it's still not valid after fallback
  if (!ogObject.ogLogo) Reflect.deleteProperty(ogObject, 'ogLogo');

  // url fallback
  if (ogObject.ogUrl) {
    const normalizedUrl = normalizePageUrl(ogObject.ogUrl, options.url);
    if (normalizedUrl) ogObject.ogUrl = normalizedUrl;
    else Reflect.deleteProperty(ogObject, 'ogUrl');
  }
  if (ogObject.twitterUrl) {
    const normalizedUrl = normalizePageUrl(ogObject.twitterUrl, options.url);
    if (normalizedUrl) ogObject.twitterUrl = normalizedUrl;
    else Reflect.deleteProperty(ogObject, 'twitterUrl');
  }
  if (!ogObject.ogUrl && shouldFallback('url')) {
    const fallbackUrl = normalizePageUrl(ogObject.twitterUrl, options.url)
      ?? normalizePageUrl(getLinkHref($, 'canonical'), options.url)
      ?? normalizePageUrl(getLinkHref($, 'alternate', 'x-default'), options.url)
      ?? normalizePageUrl(options.url, options.url);
    if (fallbackUrl) ogObject.ogUrl = fallbackUrl;
  }

  // syndicated feed fallback
  if (!ogObject.feed && shouldFallback('feed')) {
    const feedUrl = getFeedUrl($, options.url);
    if (feedUrl) ogObject.feed = feedUrl;
    else Reflect.deleteProperty(ogObject, 'feed');
  }

  // TikTok-specific date fallback
  if (isTikTok && !ogObject.ogDate && shouldFallback('date')) {
    ogObject.ogDate = getTikTokTimestampFromId(options.url) ?? getTikTokCreateTime($);
  }

  // Instagram-specific date fallback
  if (isInstagram && !ogObject.ogDate && shouldFallback('date')) {
    ogObject.ogDate = getInstagramDescriptionDate(ogObject.ogDescription);
  }

  // X-specific date fallback
  if (isX && !ogObject.ogDate && shouldFallback('date') && options.url) {
    const { pathname } = new URL(options.url);
    const parts = pathname.split('/');
    const username = (parts[1] ?? '').toLowerCase();
    const isStatus = parts[2] === 'status';
    if (isStatus) {
      const statusId = parts[3];
      ogObject.ogDate = $(`a[href*="/status/${statusId}"] time`).attr('datetime')
        ?? $('article time').attr('datetime')
        ?? $('time').attr('datetime');
    } else if (username) {
      ogObject.ogDate = $(`a[href*="/${username}/status/" i] time`)
        .get()
        .reduce<string | undefined>((latest, element) => {
          const datetime = $(element).attr('datetime');
          return datetime && (!latest || datetime > latest) ? datetime : latest;
        }, undefined);
    }
  }

  // Spotify-specific date fallback
  if (isSpotify && !ogObject.ogDate && shouldFallback('date')) {
    const date = ogObject.musicReleaseDate
      ?? getSpotifyJsonLdValue(jsonLdObjects, 'date');
    if (date) ogObject.ogDate = date;
  }

  // generic date fallback for non-X pages or when X-specific fallback fails
  if (shouldFallback('date')) {
    const dateModified = getJsonLdDate(jsonLdObjects, ['dateModified'])
      ?? ogObject.articleModifiedTime
      ?? ogObject.articleModifiedDate
      ?? ogObject.modifiedTime
      ?? ogObject.updatedTime
      ?? getMetaContent($, ['article:modified_time', 'article:modified_date', 'modified_time', 'updated_time'])
      ?? $('meta[property*="modified_time" i], meta[name*="modified_time" i]').attr('content');
    const datePublished = getJsonLdDate(jsonLdObjects, ['datePublished'])
      ?? ogObject.articlePublishedTime
      ?? ogObject.articlePublishedDate
      ?? ogObject.publishedTime
      ?? getMetaContent($, ['article:published_time', 'article:published_date', 'published_time'])
      ?? $('meta[property*="published_time" i], meta[name*="published_time" i]').attr('content');
    const dateCreated = getJsonLdDate(jsonLdObjects, ['dateCreated']);
    const genericDate = datePublished ?? dateModified ?? dateCreated;
    if (!ogObject.ogDate && genericDate) ogObject.ogDate = genericDate;
  }

  if (!ogObject.ogDate && shouldFallback('date')) {
    if (doesElementExist('head > meta[name="date"]', 'content', $)) {
      ogObject.ogDate = $('head > meta[name="date"]').attr('content');
    } else if (doesElementExist('[itemprop*="datemodified" i]', 'content', $)
      || doesElementExist('[itemprop*="datemodified" i]', 'title', $)
      || doesElementExist('[itemprop*="datemodified" i]', 'datetime', $)) {
      ogObject.ogDate = $('[itemprop*="datemodified" i]').attr('content')
        ?? $('[itemprop*="datemodified" i]').attr('title')
        ?? $('[itemprop*="datemodified" i]').attr('datetime');
    } else if (doesElementExist('[itemprop="datepublished" i]', 'content', $)
      || doesElementExist('[itemprop="datepublished" i]', 'title', $)
      || doesElementExist('[itemprop="datepublished" i]', 'datetime', $)) {
      ogObject.ogDate = $('[itemprop="datepublished" i]').attr('content')
        ?? $('[itemprop="datepublished" i]').attr('title')
        ?? $('[itemprop="datepublished" i]').attr('datetime');
    } else if (doesElementExist('[itemprop="uploaddate" i]', 'content', $)) {
      ogObject.ogDate = $('[itemprop="uploaddate" i]').attr('content');
    } else if (doesElementExist('[itemprop*="date" i]', 'content', $)) {
      ogObject.ogDate = $('[itemprop*="date" i]').attr('content')
        ?? $('[itemprop*="date" i]').attr('title');
    } else if (doesElementExist('time[itemprop*="date" i]', 'datetime', $)) {
      ogObject.ogDate = $('time[itemprop*="date" i]').attr('datetime');
    } else if (doesElementExist('time[datetime]', 'datetime', $)) {
      ogObject.ogDate = $('time[datetime]').attr('datetime');
    } else {
      const visibleDateSelector = '[class*="publish" i], [class*="date" i], '
        + '[class*="time" i], [id*="date" i], [class*="byline" i]';
      const monthNames = 'Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|'
        + 'Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|'
        + 'Nov(?:ember)?|Dec(?:ember)?';
      const monthNamePattern = new RegExp(`\\b(?:${monthNames})\\b`, 'i');
      const visibleDate = $(visibleDateSelector)
        .toArray()
        .map((element) => {
          const candidate = $(element);
          return candidate.attr('datetime')
            ?? candidate.attr('content')
            ?? candidate.attr('title')
            ?? candidate.text().replace(/\s+/g, ' ').trim();
        })
        // long text is a content block that happens to mention a date
        .find((value) => value
          && value.length <= 64
          && (
            // a year followed by a word is usually a count, such as "2000人"
            /\b(?:19|20|21)\d{2}(?:[年년]|(?![\p{L}\d_]))/u.test(value)
            || monthNamePattern.test(value)
            || /\b\d{1,2}[/-]\d{1,2}[/-](?:19|20|21)\d{2}\b/.test(value)
          ));
      if (visibleDate) ogObject.ogDate = visibleDate;
    }
  }

  if (!ogObject.ogDate && shouldFallback('date')) {
    const citationDate = ogObject.citationPublicationDate
      ?? ogObject.citationDate
      ?? ogObject.citationOnlineDate
      ?? ogObject.dctermsIssued
      ?? ogObject.dctermsCreated
      ?? ogObject.dctermsDate
      ?? getMetaContent($, [
        'citation_publication_date',
        'citation_date',
        'citation_online_date',
        'dcterms.issued',
        'dcterms.created',
        'dcterms.date',
      ]);
    if (citationDate) ogObject.ogDate = citationDate;
  }

  // favicon fallback
  if (isInstagram && shouldFallback('favicon')) {
    const appleTouchIcon = $('link[rel]').filter((index, link) => {
      const relValues = ($(link).attr('rel') ?? '').toLowerCase().split(/\s+/);
      return relValues.includes('apple-touch-icon')
        && $(link).attr('sizes')?.toLowerCase() === '180x180';
    }).first().attr('href');
    const normalizedIcon = normalizeFaviconUrl(appleTouchIcon, options.url, options.url);
    if (normalizedIcon) ogObject.favicon = normalizedIcon;
  }
  if (!ogObject.favicon && shouldFallback('favicon')) {
    const faviconCandidates = getFaviconCandidates($, options.url);
    if (faviconCandidates[0]) ogObject.favicon = faviconCandidates[0].url;
  } else if (ogObject.favicon && shouldFallback('favicon')) {
    ogObject.favicon = normalizeFaviconUrl(ogObject.favicon, options.url, options.url) ?? ogObject.favicon;
  }

  // Dependency-free article fallbacks
  if (options.readability
    && options.onlyGetOpenGraphInfo !== true
    && (shouldFallback('title') || shouldFallback('author') || shouldFallback('description')
      || shouldFallback('locale') || shouldFallback('publisher'))) {
    const article = getArticleFallback($);

    if (!ogObject.ogTitle && shouldFallback('title') && article.title) {
      ogObject.ogTitle = article.title;
    }
    if (!ogObject.author && shouldFallback('author') && article.author) {
      ogObject.author = article.author;
    }
    if (!ogObject.ogDescription && shouldFallback('description') && article.description) {
      ogObject.ogDescription = article.description;
    }
    if (!ogObject.ogLocale && shouldFallback('locale') && article.lang) {
      ogObject.ogLocale = article.lang;
    }
    if (!ogObject.ogSiteName && article.publisher) {
      ogObject.ogSiteName = article.publisher;
    }
    if (!ogObject.publisher && shouldFallback('publisher') && article.publisher) {
      ogObject.publisher = article.publisher;
    }
  }

  // set the charset
  if (doesElementExist('meta', 'charset', $)) {
    ogObject.charset = $('meta').attr('charset');
  } else if (doesElementExist('head > meta[name="charset"]', 'content', $)) {
    ogObject.charset = $('head > meta[name="charset"]').attr('content');
  } else if (doesElementExist('head > meta[http-equiv="content-type"]', 'content', $)) {
    const content = $('head > meta[http-equiv="content-type"]').attr('content') ?? '';
    const charsetRegEx = /charset=([^()<>@,;:"/[\]?.=\s]*)/i;

    if (charsetRegEx.test(content)) {
      const charsetRegExExec = charsetRegEx.exec(content);
      if (charsetRegExExec?.[1]) ogObject.charset = charsetRegExExec[1] || 'utf-8';
    }
  } else if (body) {
    const encoder = new TextEncoder();
    const uint8Array = encoder.encode(body);
    ogObject.charset = chardet.detect(uint8Array) ?? '';
  }

  return ogObject;
}

export default fallback;
