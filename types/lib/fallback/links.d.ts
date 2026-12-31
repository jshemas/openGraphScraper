import type { CheerioAPI } from 'cheerio';
/**
 * Resolves and validates a page URL.
 *
 * @param value - Absolute or relative URL.
 * @param pageUrl - Optional URL of the page containing the value.
 * @returns An absolute HTTP(S) URL, or undefined when it cannot be used safely.
 */
export declare const normalizePageUrl: (value: string | undefined, pageUrl: string | undefined) => string | undefined;
/**
 * Finds a link element by rel token and optional hreflang.
 *
 * @param $ - Loaded Cheerio document.
 * @param rel - Required rel token.
 * @param hreflang - Optional hreflang value.
 * @returns The link href, when present.
 */
export declare const getLinkHref: ($: CheerioAPI, rel: string, hreflang?: string) => string | undefined;
/**
 * Finds the preferred RSS, JSON Feed, or Atom discovery link.
 *
 * @param $ - Loaded Cheerio document.
 * @param pageUrl - Optional URL of the page containing the feed link.
 * @returns An absolute HTTP(S) feed URL, or undefined when none is valid.
 */
export declare const getFeedUrl: ($: CheerioAPI, pageUrl: string | undefined) => string | undefined;
/**
 * Determines whether an iframe URL is likely a known media player.
 *
 * @param value - Iframe source URL.
 * @returns True for known player hosts or embed/player paths.
 */
export declare const isPlayerIframe: (value: string) => boolean;
