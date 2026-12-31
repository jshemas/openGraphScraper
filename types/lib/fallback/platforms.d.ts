import type { CheerioAPI } from 'cheerio';
/** Supported hostnames for X and legacy Twitter pages. */
export declare const X_DOMAINS: Set<string>;
/** Username syntax accepted for X and Twitter profiles. */
export declare const USERNAME_REGEX: RegExp;
/** Supported Spotify page and short-link hostnames. */
export declare const SPOTIFY_DOMAINS: Set<string>;
/** Supported SoundCloud hostname. */
export declare const SOUNDCLOUD_DOMAINS: Set<string>;
/** Supported Reddit page and short-link hostnames. */
export declare const REDDIT_DOMAINS: Set<string>;
/** Supported Instagram hostname. */
export declare const INSTAGRAM_DOMAINS: Set<string>;
/** Instagram post paths that may expose embedded image data. */
export declare const INSTAGRAM_POST_PATH: RegExp;
/** Amazon short-link hostnames. */
export declare const AMZN_DOMAINS: Set<string>;
/** Country suffixes recognized for Amazon storefront hostnames. */
export declare const AMAZON_SUFFIXES: string[];
/** Complete set of recognized Amazon and Amazon short-link hostnames. */
export declare const AMAZON_DOMAINS: Set<string>;
/** Default locale for Amazon storefronts with a known country suffix. */
export declare const AMAZON_SUFFIX_LANGUAGES: Record<string, string>;
/**
 * Determines whether a URL belongs to Amazon or one of its short domains.
 */
export declare const isAmazonUrl: (url: string | undefined) => boolean;
/**
 * Gets the language associated with an Amazon country domain.
 */
export declare const getAmazonLocale: (url: string | undefined) => string | undefined;
/**
 * Determines whether a URL belongs to Instagram.
 */
export declare const isInstagramUrl: (url: string | undefined) => boolean;
/**
 * Finds the first image candidate embedded by Instagram in a post page.
 */
export declare const getInstagramFirstImage: (body: string, $: CheerioAPI) => string | undefined;
/**
 * Parses an Instagram description date into an ISO 8601 date.
 */
export declare const getInstagramDescriptionDate: (description: string | undefined) => string | undefined;
/**
 * Determines whether a URL belongs to Spotify or Spotify's short-link service.
 */
export declare const isSpotifyUrl: (url: string | undefined) => boolean;
/**
 * Determines whether a URL belongs to SoundCloud.
 */
export declare const isSoundCloudUrl: (url: string | undefined) => boolean;
/**
 * Determines whether a URL belongs to Reddit or Reddit's short-link service.
 */
export declare const isRedditUrl: (url: string | undefined) => boolean;
/**
 * Determines whether a URL belongs to Twitter or X.
 *
 * @param url - URL to inspect.
 * @returns True when the URL hostname is twitter.com or x.com.
 */
export declare const isXUrl: (url: string | undefined) => boolean;
/**
 * Extracts a username from an X or Twitter profile URL.
 *
 * @param url - Profile URL to inspect.
 * @returns The username when present and valid.
 */
export declare const getProfileUsername: (url: string | undefined) => string | undefined;
/**
 * Extracts an author name from an X page title.
 *
 * @param title - Page title to inspect.
 * @returns The author name before the X title suffix.
 */
export declare const getAuthorName: (title: string | undefined) => string | undefined;
/**
 * Determines whether a URL belongs to TikTok.
 */
export declare const isTikTokUrl: (url: string | undefined) => boolean;
/**
 * Extracts a TikTok username from a profile or video URL.
 */
export declare const getTikTokUsername: (url: string | undefined) => string | undefined;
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
export declare const getTikTokScope: ($: CheerioAPI) => Record<string, unknown> | undefined;
/**
 * Reads video details from TikTok's rehydration scope.
 *
 * @param $ - Loaded Cheerio document.
 * @returns The embedded video data, or undefined.
 */
export declare const getTikTokVideo: ($: CheerioAPI) => TikTokVideo | undefined;
/**
 * Reads profile user details from TikTok's rehydration scope.
 *
 * @param $ - Loaded Cheerio document.
 * @returns The embedded user data, or undefined.
 */
export declare const getTikTokUser: ($: CheerioAPI) => TikTokUser | undefined;
/**
 * Resolves the TikTok author name and username from page data and URL.
 *
 * @param url - TikTok page URL.
 * @param $ - Loaded Cheerio document.
 * @param title - Extracted page title used as a fallback.
 * @returns The available author name and username.
 */
export declare const getTikTokAuthorDetails: (url: string | undefined, $: CheerioAPI, title: string | undefined) => {
    authorName: string | undefined;
    username: string | undefined;
};
/**
 * Decodes the creation timestamp encoded in a TikTok video ID.
 *
 * @param url - TikTok video URL.
 * @returns The timestamp as ISO 8601, or undefined when unavailable.
 */
export declare const getTikTokTimestampFromId: (url: string | undefined) => string | undefined;
/**
 * Converts an embedded TikTok createTime value to ISO 8601.
 *
 * @param $ - Loaded Cheerio document.
 * @returns The timestamp as ISO 8601, or undefined when unavailable.
 */
export declare const getTikTokCreateTime: ($: CheerioAPI) => string | undefined;
