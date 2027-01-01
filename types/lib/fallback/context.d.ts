import type { CheerioAPI } from 'cheerio';
import type { OpenGraphScraperOptions, OnlyGetOpenGraphInfoItem } from '../types';
/** Shared inputs and derived page state used by fallback stages. */
export interface FallbackContext {
    $: CheerioAPI;
    body: string;
    isAmazon: boolean;
    isInstagram: boolean;
    isReddit: boolean;
    isSoundCloud: boolean;
    isSpotify: boolean;
    isTikTok: boolean;
    isX: boolean;
    jsonLdObjects: unknown[];
    options: OpenGraphScraperOptions;
    shouldFallback: (key: OnlyGetOpenGraphInfoItem) => boolean;
}
