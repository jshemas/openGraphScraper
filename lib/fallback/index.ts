import type { CheerioAPI } from 'cheerio';
import type { OpenGraphScraperOptions, OgObjectInternal, OnlyGetOpenGraphInfoItem } from '../types';

import {
  isAmazonUrl,
  isInstagramUrl,
  isRedditUrl,
  isSoundCloudUrl,
  isSpotifyUrl,
  isTikTokUrl,
  isXUrl,
} from './platforms';
import { getJsonLdObjects } from './jsonld';
import type { FallbackContext } from './context';
import { applyContentFallbacks } from './content';
import { applyImageFallbacks } from './imagesFallback';
import { applyMediaFallbacks } from './mediaFallback';
import { applyMetadataFallbacks } from './metadata';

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

  const context: FallbackContext = {
    $,
    body,
    isAmazon: isAmazonUrl(options.url),
    isInstagram: isInstagramUrl(options.url),
    isReddit: isRedditUrl(options.url),
    isSoundCloud: isSoundCloudUrl(options.url),
    isSpotify: isSpotifyUrl(options.url),
    isTikTok: isTikTokUrl(options.url),
    isX: isXUrl(options.url),
    jsonLdObjects: getJsonLdObjects($),
    options,
    shouldFallback,
  };

  applyContentFallbacks(ogObject, context);
  applyImageFallbacks(ogObject, context);
  applyMediaFallbacks(ogObject, context);
  applyMetadataFallbacks(ogObject, context);

  return ogObject;
}

export default fallback;
