import type { CheerioAPI } from 'cheerio';

import { getTextTitle } from './shared';

/** Supported hostnames for X and legacy Twitter pages. */
export const X_DOMAINS = new Set(['twitter.com', 'x.com']);

/** Username syntax accepted for X and Twitter profiles. */
export const USERNAME_REGEX = /^[A-Za-z0-9_]{1,15}$/;

/** Supported Spotify page and short-link hostnames. */
export const SPOTIFY_DOMAINS = new Set(['spotify.com', 'spotify.link']);

/** Supported SoundCloud hostname. */
export const SOUNDCLOUD_DOMAINS = new Set(['soundcloud.com']);

/** Supported Reddit page and short-link hostnames. */
export const REDDIT_DOMAINS = new Set(['reddit.com', 'redd.it']);

/** Supported Instagram hostname. */
export const INSTAGRAM_DOMAINS = new Set(['instagram.com']);

/** Instagram post paths that may expose embedded image data. */
export const INSTAGRAM_POST_PATH = /\/(?:p|reels?|tv|stories)\//i;

/** Amazon short-link hostnames. */
export const AMZN_DOMAINS = new Set(['a.co', 'amzn.asia', 'amzn.com', 'amzn.eu', 'amzn.in', 'amzn.to']);

/** Country suffixes recognized for Amazon storefront hostnames. */
export const AMAZON_SUFFIXES = [
  'ae', 'ca', 'cn', 'co.jp', 'co.uk', 'co.za', 'com', 'com.au', 'com.be', 'com.br',
  'com.mx', 'com.tr', 'de', 'eg', 'es', 'fr', 'ie', 'in', 'it', 'nl', 'pl', 'sa', 'se', 'sg',
];

/** Complete set of recognized Amazon and Amazon short-link hostnames. */
export const AMAZON_DOMAINS = new Set([
  ...AMZN_DOMAINS,
  ...AMAZON_SUFFIXES.map((suffix) => `amazon.${suffix}`),
]);

/** Default locale for Amazon storefronts with a known country suffix. */
export const AMAZON_SUFFIX_LANGUAGES: Record<string, string> = {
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
export const isAmazonUrl = (url: string | undefined): boolean => {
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
export const getAmazonLocale = (url: string | undefined): string | undefined => {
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
export const isInstagramUrl = (url: string | undefined): boolean => {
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
export const getInstagramFirstImage = (body: string, $: CheerioAPI): string | undefined => {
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
export const getInstagramDescriptionDate = (description: string | undefined): string | undefined => {
  if (!description) return undefined;
  const match = /\bon\s+([A-Za-z]+\s+\d{1,2},\s+\d{4})/i.exec(description);
  if (!match?.[1]) return undefined;
  const date = new Date(`${match[1]} GMT`);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};

/**
 * Determines whether a URL belongs to Spotify or Spotify's short-link service.
 */
export const isSpotifyUrl = (url: string | undefined): boolean => {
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
export const isSoundCloudUrl = (url: string | undefined): boolean => {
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
export const isRedditUrl = (url: string | undefined): boolean => {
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
export const isXUrl = (url: string | undefined): boolean => {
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
export const getProfileUsername = (url: string | undefined): string | undefined => {
  if (!url) return undefined;
  try {
    const { pathname } = new URL(url);
    const [, username = ''] = pathname.split('/');
    if (!USERNAME_REGEX.test(username)) return undefined;
    return username;
  } catch {
    return undefined;
  }
};

/**
 * Extracts an author name from an X page title.
 *
 * @param title - Page title to inspect.
 * @returns The author name before the X title suffix.
 */
export const getAuthorName = (title: string | undefined): string | undefined => {
  if (!title) return undefined;
  const name = title.split(' on X:')[0].split(' (@')[0].trim();
  return name ? name : undefined;
};

/**
 * Determines whether a URL belongs to TikTok.
 */
export const isTikTokUrl = (url: string | undefined): boolean => {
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
export const getTikTokUsername = (url: string | undefined): string | undefined => {
  if (!url) return undefined;
  try {
    const match = /^\/@([^/]+)/.exec(new URL(url).pathname);
    return match?.[1];
  } catch {
    return undefined;
  }
};

/** User fields read from TikTok's embedded rehydration data. */
export interface TikTokUser {
  nickname?: unknown;
  uniqueId?: unknown;
  avatarLarger?: unknown;
  createTime?: unknown;
}

/** Video fields read from TikTok's embedded rehydration data. */
export interface TikTokVideo {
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
export const getTikTokScope = ($: CheerioAPI): Record<string, unknown> | undefined => {
  const content = $('script[id="__UNIVERSAL_DATA_FOR_REHYDRATION__"]').text();
  if (!content) return undefined;
  try {
    const parsed = JSON.parse(content) as Record<string, unknown>;
    return parsed.__DEFAULT_SCOPE__ as Record<string, unknown> | undefined;
  } catch {
    return undefined;
  }
};

/**
 * Reads video details from TikTok's rehydration scope.
 *
 * @param $ - Loaded Cheerio document.
 * @returns The embedded video data, or undefined.
 */
export const getTikTokVideo = ($: CheerioAPI): TikTokVideo | undefined => {
  const scope = getTikTokScope($);
  const videoDetail = scope?.['webapp.video-detail'] as Record<string, unknown> | undefined;
  const itemInfo = videoDetail?.itemInfo as Record<string, unknown> | undefined;
  return itemInfo?.itemStruct as TikTokVideo | undefined;
};

/**
 * Reads profile user details from TikTok's rehydration scope.
 *
 * @param $ - Loaded Cheerio document.
 * @returns The embedded user data, or undefined.
 */
export const getTikTokUser = ($: CheerioAPI): TikTokUser | undefined => {
  const scope = getTikTokScope($);
  const userDetail = scope?.['webapp.user-detail'] as Record<string, unknown> | undefined;
  const userInfo = userDetail?.userInfo as Record<string, unknown> | undefined;
  return userInfo?.user as TikTokUser | undefined;
};

/**
 * Resolves the TikTok author name and username from page data and URL.
 *
 * @param url - TikTok page URL.
 * @param $ - Loaded Cheerio document.
 * @param title - Extracted page title used as a fallback.
 * @returns The available author name and username.
 */
export const getTikTokAuthorDetails = (url: string | undefined, $: CheerioAPI, title: string | undefined) => {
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

/**
 * Decodes the creation timestamp encoded in a TikTok video ID.
 *
 * @param url - TikTok video URL.
 * @returns The timestamp as ISO 8601, or undefined when unavailable.
 */
export const getTikTokTimestampFromId = (url: string | undefined): string | undefined => {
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

/**
 * Converts an embedded TikTok createTime value to ISO 8601.
 *
 * @param $ - Loaded Cheerio document.
 * @returns The timestamp as ISO 8601, or undefined when unavailable.
 */
export const getTikTokCreateTime = ($: CheerioAPI): string | undefined => {
  const video = getTikTokVideo($);
  const user = getTikTokUser($);
  const createTime = video?.createTime ?? user?.createTime;
  if (typeof createTime !== 'string' && typeof createTime !== 'number') return undefined;
  const timestamp = Number(createTime);
  if (!Number.isFinite(timestamp) || timestamp < 0) return undefined;
  const date = new Date(timestamp * 1000);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};
