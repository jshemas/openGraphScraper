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
export declare const normalizeFaviconUrl: (value: string | undefined, pageUrl: string | undefined, baseUrl: string | undefined) => string | undefined;
/**
 * Reads the largest declared favicon dimensions.
 *
 * @param sizes - HTML sizes attribute value.
 * @returns The width and height of the largest size, or zeroes when absent.
 */
export declare const getFaviconSize: (sizes: string | undefined) => {
    height: number;
    width: number;
};
/**
 * Calculates the icon-format score, weighted by its declared width.
 *
 * @param url - Normalized favicon URL.
 * @param width - Declared icon width.
 * @returns A score used to rank favicon candidates.
 */
export declare const getFaviconPriority: (url: string, width: number) => number;
/**
 * Collects and ranks favicon links and metadata from a document.
 *
 * @param $ - Loaded Cheerio document.
 * @param pageUrl - URL of the page being scraped.
 * @returns Favicon candidates ordered by preference.
 */
export declare const getFaviconCandidates: ($: CheerioAPI, pageUrl: string | undefined) => FaviconCandidate[];
